import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Box,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Info,
  Layers,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  TriangleAlert,
} from 'lucide-react';
import { cn } from '../../lib/utils';

export type MemoryScenario = 'basic' | 'array' | 'dangling' | 'unique' | 'shared' | 'copy';

type Tone = 'cyan' | 'lime' | 'amber' | 'rose' | 'violet';

/* ------------------------------------------------------------------ */
/* Visual state model                                                  */
/* ------------------------------------------------------------------ */

interface StackCell {
  label?: string;
  value: string;
  address: string;
  highlight?: Tone;
  invalid?: boolean;
}

interface StackVar {
  name: string;
  type: string;
  /** Displayed value for simple variables. */
  value?: string;
  /** Address of the variable itself (for arrays/structs: the first cell). */
  address: string;
  cells?: StackCell[];
  highlight?: Tone;
  dim?: boolean;
}

interface Frame {
  name: string;
  vars: StackVar[];
  note?: string;
}

interface ControlBlock {
  address: string;
  strong: number;
  weak: number;
  highlight?: Tone;
}

interface HeapBlock {
  id: string;
  label: string;
  value: string;
  address: string;
  status: 'live' | 'freed';
  highlight?: Tone;
  control?: ControlBlock;
}

interface ArrowSpec {
  from: string;
  to: string;
  tone?: Tone;
  label?: string;
  dashed?: boolean;
}

interface Note {
  tone: Tone;
  text: string;
}

interface StepVisual {
  /** 0-based index of the highlighted line in `code`. */
  line: number;
  frames: Frame[];
  heap: HeapBlock[];
  arrows: ArrowSpec[];
  note?: Note;
  caption: string;
}

interface ScenarioDef {
  id: MemoryScenario;
  title: string;
  code: string[];
  steps: StepVisual[];
  why: string;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function sv(
  name: string,
  type: string,
  value: string,
  address: string,
  extra: Partial<Pick<StackVar, 'highlight' | 'dim' | 'cells'>> = {},
): StackVar {
  return { name, type, value, address, ...extra };
}

/* ------------------------------------------------------------------ */
/* Scenario scripts                                                    */
/* ------------------------------------------------------------------ */

const X = '0x7ffd3a14';
const P = '0x7ffd3a08';

const basic: ScenarioDef = {
  id: 'basic',
  title: 'Pointer basics',
  code: ['int x = 42;', 'int* p = &x;', "std::cout << *p << '\\n';", '*p = 7;'],
  why: 'A pointer is a variable whose value is an address. Following that address with * reaches another object.',
  steps: [
    {
      line: 0,
      frames: [{ name: 'main()', vars: [sv('x', 'int', '42', X, { highlight: 'lime' })] }],
      heap: [],
      arrows: [],
      note: { tone: 'cyan', text: 'x lives at 0x7ffd3a14 and holds 42.' },
      caption:
        'int x = 42; reserves 4 bytes in the stack frame of main() and stores 42 there. A variable is a named box at a real memory address.',
    },
    {
      line: 1,
      frames: [
        {
          name: 'main()',
          vars: [sv('x', 'int', '42', X), sv('p', 'int*', X, P, { highlight: 'cyan' })],
        },
      ],
      heap: [],
      arrows: [{ from: 's:0:p', to: 's:0:x', label: '&x', tone: 'cyan' }],
      note: { tone: 'cyan', text: 'p holds the address of x, not a copy of 42.' },
      caption:
        '&x asks for the address of x. That address is stored inside p. A pointer is a variable whose value is an address, and its type (int*) says what lives there.',
    },
    {
      line: 2,
      frames: [
        {
          name: 'main()',
          vars: [
            sv('x', 'int', '42', X, { highlight: 'lime' }),
            sv('p', 'int*', X, P, { highlight: 'cyan' }),
          ],
        },
      ],
      heap: [],
      arrows: [{ from: 's:0:p', to: 's:0:x', label: '*p', tone: 'cyan' }],
      note: { tone: 'cyan', text: 'p → x → 42' },
      caption:
        '*p follows the arrow to x and reads the value stored there: 42. The * operator is called dereferencing.',
    },
    {
      line: 3,
      frames: [
        {
          name: 'main()',
          vars: [
            sv('x', 'int', '7', X, { highlight: 'lime' }),
            sv('p', 'int*', X, P, { highlight: 'cyan' }),
          ],
        },
      ],
      heap: [],
      arrows: [{ from: 's:0:p', to: 's:0:x', label: '*p = 7', tone: 'cyan' }],
      note: { tone: 'lime', text: 'x is now 7, changed through p.' },
      caption:
        'Writing *p = 7 writes to x itself. The address inside p did not change; the value at that address did. This is how a function can change a caller’s variable.',
    },
  ],
};

const ARR_ADDR = ['0x7ffd4c20', '0x7ffd4c24', '0x7ffd4c28', '0x7ffd4c2c', '0x7ffd4c30'];
const ARR_P = '0x7ffd4c10';

function arrCells(values: string[], extra: { highlight?: number; oob?: boolean } = {}): StackCell[] {
  const cells: StackCell[] = values.map((v, i) => ({
    label: `a[${i}]`,
    value: v,
    address: ARR_ADDR[i] ?? '',
    ...(extra.highlight === i ? { highlight: 'lime' as Tone } : {}),
  }));
  if (extra.oob) {
    cells.push({ label: 'out of bounds', value: '?', address: ARR_ADDR[4] ?? '', invalid: true });
  }
  return cells;
}

const array: ScenarioDef = {
  id: 'array',
  title: 'Array addressing',
  code: [
    'int a[4] = {10, 20, 30, 40};',
    'int* p = a;',
    "std::cout << *(p + 2) << '\\n';",
    'p = p + 4;   // one past the end',
  ],
  why: 'Pointer arithmetic adds whole elements (index × sizeof(element)). You may form a one-past-the-end pointer, but never dereference it.',
  steps: [
    {
      line: 0,
      frames: [
        {
          name: 'main()',
          vars: [
            { name: 'a', type: 'int[4]', address: ARR_ADDR[0] ?? '', cells: arrCells(['10', '20', '30', '40']) },
          ],
        },
      ],
      heap: [],
      arrows: [],
      note: { tone: 'cyan', text: '&a[i] = base + i × sizeof(int)' },
      caption:
        'An array is one contiguous block of four ints. a starts at 0x7ffd4c20. Each int takes 4 bytes, so a[1] sits at 0x7ffd4c24, exactly 4 bytes later.',
    },
    {
      line: 1,
      frames: [
        {
          name: 'main()',
          vars: [
            { name: 'a', type: 'int[4]', address: ARR_ADDR[0] ?? '', cells: arrCells(['10', '20', '30', '40']) },
            sv('p', 'int*', ARR_ADDR[0] ?? '', ARR_P, { highlight: 'cyan' }),
          ],
        },
      ],
      heap: [],
      arrows: [{ from: 's:0:p', to: 's:0:a:0', label: 'p = a', tone: 'cyan' }],
      note: { tone: 'cyan', text: 'p points at a[0]. The array itself was not copied.' },
      caption:
        'The name of an array converts to a pointer to its first element. p now holds the same address as &a[0], so p and a reach the same memory.',
    },
    {
      line: 2,
      frames: [
        {
          name: 'main()',
          vars: [
            {
              name: 'a',
              type: 'int[4]',
              address: ARR_ADDR[0] ?? '',
              cells: arrCells(['10', '20', '30', '40'], { highlight: 2 }),
            },
            sv('p', 'int*', ARR_ADDR[2] ?? '', ARR_P, { highlight: 'cyan' }),
          ],
        },
      ],
      heap: [],
      arrows: [{ from: 's:0:p', to: 's:0:a:2', label: 'p + 2', tone: 'cyan' }],
      note: { tone: 'cyan', text: '0x7ffd4c20 + 2 × 4 = 0x7ffd4c28 → 30' },
      caption:
        'p + 2 does not add 2 bytes: it adds two elements. The compiler multiplies 2 by sizeof(int), then * reads the value at the new address: 30.',
    },
    {
      line: 3,
      frames: [
        {
          name: 'main()',
          vars: [
            {
              name: 'a',
              type: 'int[4]',
              address: ARR_ADDR[0] ?? '',
              cells: arrCells(['10', '20', '30', '40'], { oob: true }),
            },
            sv('p', 'int*', ARR_ADDR[4] ?? '', ARR_P, { highlight: 'rose' }),
          ],
        },
      ],
      heap: [],
      arrows: [{ from: 's:0:p', to: 's:0:a:4', label: 'one past the end', tone: 'rose', dashed: true }],
      note: {
        tone: 'rose',
        text: 'Forming this pointer is legal. Reading *p is undefined behaviour.',
      },
      caption:
        'p = p + 4 points one past the last element. That pointer value may exist, but nothing lives there. Dereferencing it is undefined behaviour. Loops must stop with i < n, not i <= n.',
    },
  ],
};

const DANGLE_P = '0x7ffd8b10';
const DANGLE_H = '0x600001a0';

const dangling: ScenarioDef = {
  id: 'dangling',
  title: 'Dangling pointer',
  code: [
    'int* p = new int(5);',
    'delete p;',
    "std::cout << *p << '\\n'; // undefined behaviour",
  ],
  why: 'delete ends the object, not the pointer. Modern C++ avoids this whole class of bug with RAII and smart pointers.',
  steps: [
    {
      line: 0,
      frames: [{ name: 'main()', vars: [sv('p', 'int*', DANGLE_H, DANGLE_P, { highlight: 'cyan' })] }],
      heap: [
        { id: 'h1', label: 'heap · int', value: '5', address: DANGLE_H, status: 'live', highlight: 'lime' },
      ],
      arrows: [{ from: 's:0:p', to: 'h:h1', label: 'new int(5)', tone: 'cyan' }],
      note: { tone: 'cyan', text: 'The int has no name, only an address.' },
      caption:
        'new asks the heap for memory for one int, stores 5 there, and gives you its address. That object lives until you delete it, not until the end of the function.',
    },
    {
      line: 1,
      frames: [{ name: 'main()', vars: [sv('p', 'int*', DANGLE_H, DANGLE_P, { highlight: 'rose' })] }],
      heap: [{ id: 'h1', label: 'heap · int', value: '5', address: DANGLE_H, status: 'freed', highlight: 'rose' }],
      arrows: [{ from: 's:0:p', to: 'h:h1', label: 'dangling', tone: 'rose', dashed: true }],
      note: { tone: 'rose', text: 'p still holds 0x600001a0, but no object lives there.' },
      caption:
        'delete p ends the lifetime of the int and returns its memory to the heap. It does not change p. A pointer that points at an object which no longer exists is a dangling pointer.',
    },
    {
      line: 2,
      frames: [{ name: 'main()', vars: [sv('p', 'int*', DANGLE_H, DANGLE_P, { highlight: 'rose' })] }],
      heap: [{ id: 'h1', label: 'heap · int', value: '5', address: DANGLE_H, status: 'freed', highlight: 'rose' }],
      arrows: [{ from: 's:0:p', to: 'h:h1', label: '*p ??', tone: 'rose', dashed: true }],
      note: {
        tone: 'rose',
        text: 'Undefined behaviour: may print 5, print garbage, or crash.',
      },
      caption:
        '*p reads memory that no longer holds a live object. C++ calls this undefined behaviour: the standard gives no guaranteed result. delete does not make the pointer null. Use smart pointers so this cannot happen.',
    },
  ],
};

const U_P = '0x7ffd6f20';
const U_Q = '0x7ffd6f18';
const U_H = '0x600002c0';

const unique: ScenarioDef = {
  id: 'unique',
  title: 'unique_ptr & move',
  code: [
    'auto p = std::make_unique<int>(42);',
    'auto q = std::move(p);',
    "std::cout << *q << '\\n';",
    '// scope ends: q’s destructor deletes the int',
  ],
  why: 'unique_ptr encodes single ownership in the type: it moves, it cannot be copied, and it deletes automatically.',
  steps: [
    {
      line: 0,
      frames: [
        {
          name: 'main()',
          vars: [sv('p', 'unique_ptr<int>', U_H, U_P, { highlight: 'cyan' })],
        },
      ],
      heap: [{ id: 'h1', label: 'heap · int', value: '42', address: U_H, status: 'live', highlight: 'lime' }],
      arrows: [{ from: 's:0:p', to: 'h:h1', label: 'owns', tone: 'cyan' }],
      note: { tone: 'cyan', text: 'Exactly one owner at any moment.' },
      caption:
        'make_unique allocates one int on the heap and hands ownership to p. There is no raw new and no delete to remember.',
    },
    {
      line: 1,
      frames: [
        {
          name: 'main()',
          vars: [
            sv('q', 'unique_ptr<int>', U_H, U_Q, { highlight: 'cyan' }),
            sv('p', 'unique_ptr<int>', 'nullptr', U_P, { dim: true }),
          ],
        },
      ],
      heap: [{ id: 'h1', label: 'heap · int', value: '42', address: U_H, status: 'live', highlight: 'lime' }],
      arrows: [{ from: 's:0:q', to: 'h:h1', label: 'owns', tone: 'cyan' }],
      note: { tone: 'amber', text: 'std::move transfers ownership. p is left empty, so there is no double delete.' },
      caption:
        'std::move(p) hands ownership to q and sets p to nullptr. Moving is the only way a unique_ptr changes owner. Copying is forbidden, because two owners would both delete the int.',
    },
    {
      line: 2,
      frames: [
        {
          name: 'main()',
          vars: [
            sv('q', 'unique_ptr<int>', U_H, U_Q, { highlight: 'cyan' }),
            sv('p', 'unique_ptr<int>', 'nullptr', U_P, { dim: true }),
          ],
        },
      ],
      heap: [{ id: 'h1', label: 'heap · int', value: '42', address: U_H, status: 'live', highlight: 'lime' }],
      arrows: [{ from: 's:0:q', to: 'h:h1', label: '*q', tone: 'cyan' }],
      note: { tone: 'lime', text: '*q reads 42 through the owned pointer.' },
      caption:
        '*q dereferences the owned int and reads 42. q works just like a raw pointer for access, while the ownership rules stop leaks and double deletes.',
    },
    {
      line: 3,
      frames: [{ name: 'main()', vars: [], note: 'scope ended: p and q destroyed' }],
      heap: [{ id: 'h1', label: 'heap · int', value: '42', address: U_H, status: 'freed', highlight: 'rose' }],
      arrows: [],
      note: { tone: 'lime', text: 'q’s destructor ran automatically → delete.' },
      caption:
        'When q goes out of scope its destructor runs and deletes the int. This is RAII: resource release is tied to lifetime, so it happens on every exit path, including exceptions.',
    },
  ],
};

const S_A = '0x7ffd9a10';
const S_B = '0x7ffd9a08';
const S_W = '0x7ffd9a00';
const S_H = '0x60000310';
const S_C = '0x60000300';

function sharedHeap(status: 'live' | 'freed', strong: number, weak: number, opts: { heapHl?: Tone; ctrlHl?: Tone } = {}): HeapBlock[] {
  return [
    {
      id: 'h1',
      label: 'heap · int',
      value: '42',
      address: S_H,
      status,
      ...(opts.heapHl ? { highlight: opts.heapHl } : {}),
      control: { address: S_C, strong, weak, ...(opts.ctrlHl ? { highlight: opts.ctrlHl } : {}) },
    },
  ];
}

const shared: ScenarioDef = {
  id: 'shared',
  title: 'shared_ptr & weak_ptr',
  code: [
    'auto a = std::make_shared<int>(42); // strong = 1',
    'auto b = a;                         // strong = 2',
    'std::weak_ptr<int> w = a;           // weak = 1',
    'b.reset();                          // strong = 1',
    'a.reset();                          // strong = 0 → int destroyed',
  ],
  why: 'shared_ptr shares ownership through a reference count. weak_ptr observes without owning, so it cannot create ownership cycles.',
  steps: [
    {
      line: 0,
      frames: [{ name: 'main()', vars: [sv('a', 'shared_ptr<int>', S_H, S_A, { highlight: 'cyan' })] }],
      heap: sharedHeap('live', 1, 0, { heapHl: 'lime' }),
      arrows: [{ from: 's:0:a', to: 'h:h1', label: 'owner', tone: 'cyan' }],
      note: { tone: 'cyan', text: 'strong = 1 → one owner.' },
      caption:
        'make_shared allocates the int and a control block. The control block counts strong owners (shared_ptrs) and weak observers (weak_ptrs). Here strong = 1, weak = 0.',
    },
    {
      line: 1,
      frames: [
        {
          name: 'main()',
          vars: [
            sv('a', 'shared_ptr<int>', S_H, S_A, { highlight: 'cyan' }),
            sv('b', 'shared_ptr<int>', S_H, S_B, { highlight: 'cyan' }),
          ],
        },
      ],
      heap: sharedHeap('live', 2, 0, { heapHl: 'lime' }),
      arrows: [
        { from: 's:0:a', to: 'h:h1', label: 'owner', tone: 'cyan' },
        { from: 's:0:b', to: 'h:h1', label: 'owner', tone: 'cyan' },
      ],
      note: { tone: 'cyan', text: 'strong = 2 → two owners, still one int.' },
      caption:
        'Copying a shared_ptr adds another owner. The int is not copied. a and b both point at the same object, and the strong count rises to 2.',
    },
    {
      line: 2,
      frames: [
        {
          name: 'main()',
          vars: [
            sv('a', 'shared_ptr<int>', S_H, S_A),
            sv('b', 'shared_ptr<int>', S_H, S_B),
            sv('w', 'weak_ptr<int>', S_H, S_W, { highlight: 'violet' }),
          ],
        },
      ],
      heap: sharedHeap('live', 2, 1, { ctrlHl: 'violet' }),
      arrows: [
        { from: 's:0:a', to: 'h:h1', label: 'owner', tone: 'cyan' },
        { from: 's:0:b', to: 'h:h1', label: 'owner', tone: 'cyan' },
        { from: 's:0:w', to: 'c:h1', label: 'observes', tone: 'violet', dashed: true },
      ],
      note: { tone: 'violet', text: 'weak = 1 → w observes, but does not own.' },
      caption:
        'A weak_ptr points at the object without keeping it alive. It does not change the strong count, so it can never create an ownership cycle. Call lock() to get a shared_ptr if the object is still alive.',
    },
    {
      line: 3,
      frames: [
        {
          name: 'main()',
          vars: [
            sv('a', 'shared_ptr<int>', S_H, S_A, { highlight: 'cyan' }),
            sv('b', 'shared_ptr<int>', 'nullptr', S_B, { dim: true }),
            sv('w', 'weak_ptr<int>', S_H, S_W),
          ],
        },
      ],
      heap: sharedHeap('live', 1, 1, { heapHl: 'lime' }),
      arrows: [
        { from: 's:0:a', to: 'h:h1', label: 'owner', tone: 'cyan' },
        { from: 's:0:w', to: 'c:h1', label: 'observes', tone: 'violet', dashed: true },
      ],
      note: { tone: 'cyan', text: 'strong = 1. The int is still alive.' },
      caption:
        'b.reset() gives up b’s share. The strong count drops to 1, so the int is still alive because a still owns it. The weak count is unchanged.',
    },
    {
      line: 4,
      frames: [
        {
          name: 'main()',
          vars: [
            sv('a', 'shared_ptr<int>', 'nullptr', S_A, { dim: true }),
            sv('b', 'shared_ptr<int>', 'nullptr', S_B, { dim: true }),
            sv('w', 'weak_ptr<int>', 'expired', S_W, { highlight: 'rose' }),
          ],
        },
      ],
      heap: sharedHeap('freed', 0, 1, { ctrlHl: 'rose' }),
      arrows: [{ from: 's:0:w', to: 'c:h1', label: 'expired', tone: 'rose', dashed: true }],
      note: { tone: 'rose', text: 'strong = 0 → int destroyed. w.expired() is now true.' },
      caption:
        'a.reset() drops the strong count to 0, so the int is destroyed immediately. The control block stays alive while weak count > 0. w now reports expired() and lock() returns null.',
    },
  ],
};

const C_A = '0x7ffd2f30';
const C_B = '0x7ffd2f28';
const C_R = '0x7ffd2f18';

function pointCells(x: string, y: string, base: 'a' | 'b', highlight?: 'x' | 'y' | 'both'): StackCell[] {
  const addrX = base === 'a' ? '0x7ffd2f30' : '0x7ffd2f28';
  const addrY = base === 'a' ? '0x7ffd2f34' : '0x7ffd2f2c';
  return [
    { label: 'x', value: x, address: addrX, ...(highlight === 'x' || highlight === 'both' ? { highlight: 'lime' as Tone } : {}) },
    { label: 'y', value: y, address: addrY, ...(highlight === 'y' || highlight === 'both' ? { highlight: 'lime' as Tone } : {}) },
  ];
}

const copy: ScenarioDef = {
  id: 'copy',
  title: 'Copy vs reference',
  code: [
    'Point a{1, 2};',
    'Point b = a;       // copy',
    'Point& r = a;      // alias',
    'a.x = 9;',
    "std::cout << r.x << ' ' << b.x << '\\n';",
  ],
  why: 'A copy owns independent data; a reference is another name for existing data. Choose the one you actually mean.',
  steps: [
    {
      line: 0,
      frames: [
        {
          name: 'main()',
          vars: [{ name: 'a', type: 'Point', address: C_A, cells: pointCells('1', '2', 'a') }],
        },
      ],
      heap: [],
      arrows: [],
      note: { tone: 'cyan', text: 'a.x and a.y are two ints, side by side.' },
      caption:
        'Point a{1, 2} creates one object with two int members, x and y, next to each other on the stack. a.x lives at 0x7ffd2f30 and a.y at 0x7ffd2f34.',
    },
    {
      line: 1,
      frames: [
        {
          name: 'main()',
          vars: [
            { name: 'a', type: 'Point', address: C_A, cells: pointCells('1', '2', 'a') },
            { name: 'b', type: 'Point', address: C_B, cells: pointCells('1', '2', 'b', 'both'), highlight: 'amber' },
          ],
        },
      ],
      heap: [],
      arrows: [],
      note: { tone: 'amber', text: 'Two objects, two separate blocks of memory.' },
      caption:
        'Point b = a copies the object: b gets its own x and y with the same values. The two objects are independent from this moment on.',
    },
    {
      line: 2,
      frames: [
        {
          name: 'main()',
          vars: [
            { name: 'a', type: 'Point', address: C_A, cells: pointCells('1', '2', 'a') },
            { name: 'b', type: 'Point', address: C_B, cells: pointCells('1', '2', 'b') },
            sv('r', 'Point&', 'alias of a', C_R, { highlight: 'cyan' }),
          ],
        },
      ],
      heap: [],
      arrows: [{ from: 's:0:r', to: 's:0:a', label: 'alias', tone: 'cyan' }],
      note: { tone: 'cyan', text: 'A reference is another name for a, not a new object.' },
      caption:
        'Point& r = a does not copy anything. r is another name for a. A reference must be initialised and can never be made to refer to a different object.',
    },
    {
      line: 3,
      frames: [
        {
          name: 'main()',
          vars: [
            { name: 'a', type: 'Point', address: C_A, cells: pointCells('9', '2', 'a', 'x') },
            { name: 'b', type: 'Point', address: C_B, cells: pointCells('1', '2', 'b') },
            sv('r', 'Point&', 'alias of a', C_R, { highlight: 'cyan' }),
          ],
        },
      ],
      heap: [],
      arrows: [{ from: 's:0:r', to: 's:0:a', label: 'r.x is a.x', tone: 'cyan' }],
      note: { tone: 'lime', text: 'r.x is 9 immediately. b.x is still 1.' },
      caption:
        'a.x = 9 changes a. Because r is a, r.x is also 9 immediately; nothing had to be updated. b is an independent copy, so b.x stays 1.',
    },
    {
      line: 4,
      frames: [
        {
          name: 'main()',
          vars: [
            { name: 'a', type: 'Point', address: C_A, cells: pointCells('9', '2', 'a', 'x') },
            { name: 'b', type: 'Point', address: C_B, cells: pointCells('1', '2', 'b', 'x') },
            sv('r', 'Point&', 'alias of a', C_R, { highlight: 'cyan' }),
          ],
        },
      ],
      heap: [],
      arrows: [{ from: 's:0:r', to: 's:0:a', label: 'alias', tone: 'cyan' }],
      note: { tone: 'lime', text: 'Output: 9 1' },
      caption:
        'The program prints 9 1. Reading through r reads a, while b keeps its own copy. Choosing a copy or a reference is choosing an independent value or a shared object.',
    },
  ],
};

const SCENARIO_LIST: ScenarioDef[] = [basic, array, dangling, unique, shared, copy];
const SCENARIOS: Record<MemoryScenario, ScenarioDef> = SCENARIO_LIST.reduce(
  (acc, s) => {
    acc[s.id] = s;
    return acc;
  },
  {} as Record<MemoryScenario, ScenarioDef>,
);

/* ------------------------------------------------------------------ */
/* Styling tables                                                      */
/* ------------------------------------------------------------------ */

const TONE: Record<
  Tone,
  { text: string; border: string; bg: string; stroke: string; chip: string }
> = {
  cyan: {
    text: 'text-cyan-300',
    border: 'border-cyan-400/50',
    bg: 'bg-cyan-400/10',
    stroke: '#4de6f2',
    chip: 'border-cyan-400/30 bg-cyan-400/10 text-cyan-100',
  },
  lime: {
    text: 'text-lime-300',
    border: 'border-lime-400/50',
    bg: 'bg-lime-400/10',
    stroke: '#bff257',
    chip: 'border-lime-400/30 bg-lime-400/10 text-lime-100',
  },
  amber: {
    text: 'text-amber-300',
    border: 'border-amber-400/50',
    bg: 'bg-amber-400/10',
    stroke: '#fbbf24',
    chip: 'border-amber-400/30 bg-amber-400/10 text-amber-100',
  },
  rose: {
    text: 'text-rose-300',
    border: 'border-rose-400/50',
    bg: 'bg-rose-500/10',
    stroke: '#fb7185',
    chip: 'border-rose-400/30 bg-rose-500/10 text-rose-100',
  },
  violet: {
    text: 'text-violet-300',
    border: 'border-violet-400/50',
    bg: 'bg-violet-400/10',
    stroke: '#a78bfa',
    chip: 'border-violet-400/30 bg-violet-400/10 text-violet-100',
  },
};

const TONES: Tone[] = ['cyan', 'lime', 'amber', 'rose', 'violet'];

type GetRef = (id: string) => (el: HTMLElement | null) => void;

/* ------------------------------------------------------------------ */
/* Small presentational pieces                                         */
/* ------------------------------------------------------------------ */

function CodeLine({ text }: { text: string }) {
  const commentAt = text.indexOf('//');
  if (commentAt === -1) return <span>{text}</span>;
  return (
    <>
      <span>{text.slice(0, commentAt)}</span>
      <span className="text-mist-500">{text.slice(commentAt)}</span>
    </>
  );
}

function StackVarRow({
  frameIndex,
  variable,
  getRef,
}: {
  frameIndex: number;
  variable: StackVar;
  getRef: GetRef;
}) {
  const baseId = `s:${frameIndex}:${variable.name}`;
  const hl = variable.highlight;

  if (variable.cells) {
    return (
      <div
        ref={getRef(baseId)}
        className={cn(
          'rounded-lg border px-2.5 py-2 transition-colors duration-300',
          hl ? `${TONE[hl].border} ${TONE[hl].bg}` : 'border-white/10 bg-ink-850/80',
        )}
      >
        <div className="mb-1.5 flex items-baseline justify-between gap-3">
          <span className="font-mono text-xs text-mist-100">
            {variable.name} <span className="text-mist-500">· {variable.type}</span>
          </span>
          <span className="font-mono text-[10px] text-mist-500">@ {variable.address}</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {variable.cells.map((cell, ci) => (
            <div
              key={ci}
              ref={getRef(`${baseId}:${ci}`)}
              className={cn(
                'min-w-[62px] rounded-md border px-2 py-1.5 text-center transition-colors duration-300',
                cell.invalid
                  ? 'border-dashed border-rose-400/60 bg-rose-500/10'
                  : cell.highlight
                    ? `${TONE[cell.highlight].border} ${TONE[cell.highlight].bg}`
                    : 'border-white/10 bg-ink-900/80',
              )}
            >
              <div className="truncate font-mono text-[9px] leading-tight text-mist-500">{cell.label}</div>
              <div
                className={cn(
                  'font-mono text-base font-semibold leading-tight',
                  cell.invalid
                    ? 'text-rose-300'
                    : cell.highlight
                      ? TONE[cell.highlight].text
                      : 'text-mist-50',
                )}
              >
                {cell.value}
              </div>
              <div className="font-mono text-[9px] leading-tight text-mist-500">{cell.address}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={getRef(baseId)}
      className={cn(
        'rounded-lg border px-2.5 py-1.5 transition-colors duration-300',
        hl ? `${TONE[hl].border} ${TONE[hl].bg}` : 'border-white/10 bg-ink-850/80',
        variable.dim && 'opacity-60',
      )}
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className="truncate font-mono text-xs text-mist-100">
          {variable.name} <span className="text-mist-500">· {variable.type}</span>
        </span>
        <span
          className={cn(
            'shrink-0 font-mono text-sm font-semibold',
            variable.value === 'nullptr'
              ? 'text-mist-400'
              : hl
                ? TONE[hl].text
                : 'text-mist-50',
          )}
        >
          {variable.value}
        </span>
      </div>
      <div className="mt-0.5 font-mono text-[10px] text-mist-500">@ {variable.address}</div>
    </div>
  );
}

function HeapBlockView({
  block,
  getRef,
}: {
  block: HeapBlock;
  getRef: GetRef;
}) {
  const freed = block.status === 'freed';
  const hl = block.highlight;
  const control = block.control;

  return (
    <div className="flex min-w-0 items-stretch gap-2">
      <div
        ref={getRef(`h:${block.id}`)}
        className={cn(
          'min-w-[132px] flex-1 rounded-lg border px-3 py-2 transition-colors duration-300',
          freed
            ? 'border-dashed border-rose-400/50 bg-rose-500/[0.06]'
            : hl
              ? `${TONE[hl].border} ${TONE[hl].bg}`
              : 'border-lime-400/30 bg-lime-400/[0.05]',
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-mist-400">{block.label}</span>
          <span
            className={cn(
              'rounded-full border px-1.5 py-0.5 font-mono text-[9px] leading-none',
              freed
                ? 'border-rose-400/40 bg-rose-500/10 text-rose-300'
                : 'border-lime-400/30 bg-lime-400/10 text-lime-300',
            )}
          >
            {freed ? 'freed' : 'live'}
          </span>
        </div>
        <div
          className={cn(
            'mt-0.5 font-mono text-lg font-semibold leading-tight',
            freed ? 'text-rose-300/70 line-through decoration-rose-400/70' : 'text-mist-50',
          )}
        >
          {block.value}
        </div>
        <div className="font-mono text-[10px] text-mist-500">@ {block.address}</div>
      </div>

      {control && (
        <div
          ref={getRef(`c:${block.id}`)}
          className={cn(
            'w-[116px] shrink-0 rounded-lg border px-2.5 py-2 transition-colors duration-300',
            control.highlight
              ? `${TONE[control.highlight].border} ${TONE[control.highlight].bg}`
              : 'border-violet-400/30 bg-violet-400/[0.06]',
          )}
        >
          <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-violet-300">control block</div>
          <div className="mt-1 flex items-center justify-between font-mono text-[11px]">
            <span className="text-mist-400">strong</span>
            <span className={cn('font-semibold', control.strong > 0 ? 'text-lime-300' : 'text-rose-300')}>
              {control.strong}
            </span>
          </div>
          <div className="flex items-center justify-between font-mono text-[11px]">
            <span className="text-mist-400">weak</span>
            <span className={cn('font-semibold', control.weak > 0 ? 'text-violet-300' : 'text-mist-500')}>
              {control.weak}
            </span>
          </div>
          <div className="mt-0.5 font-mono text-[9px] text-mist-500">@ {control.address}</div>
        </div>
      )}
    </div>
  );
}

interface ArrowPath {
  id: string;
  d: string;
  label?: string;
  lx: number;
  ly: number;
  tone: Tone;
  dashed: boolean;
  flowing: boolean;
}

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

export function MemoryExplorer({
  scenario = 'basic',
  compact = false,
}: {
  scenario?: MemoryScenario;
  compact?: boolean;
}) {
  const reduceMotion = useReducedMotion() ?? false;
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, '');

  const [active, setActive] = useState<MemoryScenario>(scenario);
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  // Follow the prop when the parent changes the scenario (e.g. a new demo step).
  useEffect(() => {
    setActive(scenario);
    setStepIndex(0);
    setPlaying(false);
  }, [scenario]);

  const scenarioDef = SCENARIOS[active];
  const steps = scenarioDef.steps;
  const stepCount = steps.length;
  const safeIndex = Math.min(Math.max(stepIndex, 0), stepCount - 1);
  const visual = steps[safeIndex] as StepVisual;
  const atEnd = safeIndex >= stepCount - 1;

  /* ---------------- measurement ---------------- */

  const diagramRef = useRef<HTMLDivElement | null>(null);
  const nodesRef = useRef<Map<string, HTMLElement>>(new Map());
  const refCache = useRef<Map<string, (el: HTMLElement | null) => void>>(new Map());

  const getRef = useCallback<GetRef>((id) => {
    let fn = refCache.current.get(id);
    if (!fn) {
      fn = (el: HTMLElement | null) => {
        if (el) nodesRef.current.set(id, el);
        else nodesRef.current.delete(id);
      };
      refCache.current.set(id, fn);
    }
    return fn;
  }, []);

  const [paths, setPaths] = useState<ArrowPath[]>([]);

  useLayoutEffect(() => {
    let settleA = 0;
    let settleB = 0;

    const measure = () => {
      const container = diagramRef.current;
      if (!container) return;
      const cRect = container.getBoundingClientRect();
      const next: ArrowPath[] = [];

      for (const arrow of visual.arrows) {
        const fromEl = nodesRef.current.get(arrow.from);
        const toEl = nodesRef.current.get(arrow.to);
        if (!fromEl || !toEl) continue;

        const f = fromEl.getBoundingClientRect();
        const t = toEl.getBoundingClientRect();
        if (f.width === 0 || t.width === 0) continue;

        const fl = f.left - cRect.left;
        const ft = f.top - cRect.top;
        const tl = t.left - cRect.left;
        const tt = t.top - cRect.top;

        // Two nodes side by side → route horizontally. Stacked (small screens) → route vertically.
        const horizontallyDisjoint = tl >= fl + f.width - 2 || fl >= tl + t.width - 2;

        let d: string;
        let lx: number;
        let ly: number;

        if (horizontallyDisjoint) {
          const toRight = tl + t.width / 2 >= fl + f.width / 2;
          const x1 = toRight ? fl + f.width : fl;
          const y1 = ft + f.height / 2;
          const x2 = toRight ? tl - 3 : tl + t.width + 3;
          const y2 = tt + t.height / 2;
          const bend = Math.max(26, Math.abs(x2 - x1) * 0.42);
          const c1x = x1 + (toRight ? bend : -bend);
          const c2x = x2 - (toRight ? bend : -bend);
          d = `M ${x1} ${y1} C ${c1x} ${y1}, ${c2x} ${y2}, ${x2} ${y2}`;
          lx = 0.125 * x1 + 0.375 * c1x + 0.375 * c2x + 0.125 * x2;
          ly = (y1 + y2) / 2;
        } else {
          const toBelow = tt + t.height / 2 >= ft + f.height / 2;
          const x1 = fl + f.width / 2;
          const y1 = toBelow ? ft + f.height : ft;
          const x2 = tl + t.width / 2;
          const y2 = toBelow ? tt - 3 : tt + t.height + 3;
          const bend = Math.max(18, Math.abs(y2 - y1) * 0.45);
          const c1y = y1 + (toBelow ? bend : -bend);
          const c2y = y2 - (toBelow ? bend : -bend);
          d = `M ${x1} ${y1} C ${x1} ${c1y}, ${x2} ${c2y}, ${x2} ${y2}`;
          lx = (x1 + x2) / 2;
          ly = 0.125 * y1 + 0.375 * c1y + 0.375 * c2y + 0.125 * y2;
        }

        next.push({
          id: arrow.from + '→' + arrow.to,
          d,
          ...(arrow.label ? { label: arrow.label } : {}),
          lx,
          ly,
          tone: arrow.tone ?? 'cyan',
          dashed: arrow.dashed ?? false,
          flowing: !(arrow.dashed ?? false) && !reduceMotion,
        });
      }

      setPaths(next);
    };

    measure();
    // Re-measure once enter/exit transitions have settled.
    settleA = window.setTimeout(measure, 160);
    settleB = window.setTimeout(measure, 360);

    let observer: ResizeObserver | undefined;
    const container = diagramRef.current;
    if (container && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => measure());
      observer.observe(container);
    }
    window.addEventListener('resize', measure);

    return () => {
      window.clearTimeout(settleA);
      window.clearTimeout(settleB);
      observer?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [visual, compact, active, reduceMotion]);

  /* ---------------- autoplay ---------------- */

  useEffect(() => {
    if (!playing) return;
    if (safeIndex >= stepCount - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIndex((i) => Math.min(i + 1, stepCount - 1));
    }, 2600);
    return () => window.clearTimeout(timer);
  }, [playing, safeIndex, stepCount]);

  /* ---------------- handlers ---------------- */

  const selectScenario = (id: MemoryScenario) => {
    if (id === active) return;
    setActive(id);
    setStepIndex(0);
    setPlaying(false);
  };

  const reset = () => {
    setStepIndex(0);
    setPlaying(false);
  };

  const goBack = () => {
    setPlaying(false);
    setStepIndex((i) => Math.max(0, i - 1));
  };

  const goForward = () => {
    setPlaying(false);
    setStepIndex((i) => Math.min(stepCount - 1, i + 1));
  };

  const togglePlay = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (atEnd) setStepIndex(0);
    setPlaying(true);
  };

  const iconButton =
    'inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-mist-200 transition-colors hover:border-cyan-400/40 hover:text-cyan-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-white/10 disabled:hover:text-mist-200';

  const note = visual.note;

  return (
    <section
      role="group"
      aria-label={`Memory Explorer: ${scenarioDef.title}`}
      className={cn(
        'relative overflow-hidden rounded-2xl border border-white/10 bg-ink-850 shadow-panel',
        compact ? 'p-3 sm:p-4' : 'p-4 sm:p-5',
      )}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-violet-400/30 bg-violet-400/10 text-violet-300">
            <Cpu size={16} aria-hidden />
          </span>
          <div>
            <h3
              className={cn(
                'font-display font-semibold tracking-tight text-mist-50',
                compact ? 'text-sm' : 'text-base',
              )}
            >
              Memory Explorer
            </h3>
            {!compact && (
              <p className="text-xs text-mist-400">
                Stack frames, heap blocks and pointers. Step through what happens.
              </p>
            )}
          </div>
        </div>
        <span className="rounded-full border border-white/10 bg-ink-950/60 px-2.5 py-1 font-mono text-[10px] tabular-nums text-mist-300">
          Step {safeIndex + 1} / {stepCount}
        </span>
      </div>

      {/* Scenario tabs */}
      <div role="tablist" aria-label="Memory scenarios" className="mt-4 flex flex-wrap gap-1.5">
        {SCENARIO_LIST.map((s) => {
          const selected = s.id === active;
          return (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => selectScenario(s.id)}
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60',
                selected
                  ? 'border-cyan-400/50 bg-cyan-400/10 text-cyan-100'
                  : 'border-white/10 bg-white/[0.02] text-mist-300 hover:border-white/20 hover:text-mist-100',
              )}
            >
              {s.title}
            </button>
          );
        })}
      </div>

      {/* Code panel */}
      <div className="mt-4 overflow-hidden rounded-xl border border-white/10 bg-ink-950/70">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-3 py-1.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-mist-500">main.cpp</span>
          <span className="font-mono text-[10px] text-mist-500">{scenarioDef.title}</span>
        </div>
        <div className="overflow-x-auto py-1.5">
          {scenarioDef.code.map((line, i) => {
            const current = i === visual.line;
            return (
              <div
                key={i}
                className={cn(
                  'flex items-stretch gap-2.5 whitespace-pre px-3 font-mono leading-6 transition-colors duration-300',
                  compact ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-[13px]',
                  current ? 'bg-cyan-400/[0.08]' : 'bg-transparent',
                )}
              >
                <span
                  className={cn(
                    'w-4 shrink-0 select-none text-right tabular-nums',
                    current ? 'text-cyan-300' : 'text-mist-600',
                  )}
                >
                  {i + 1}
                </span>
                <span
                  className={cn(
                    'w-[2px] shrink-0 rounded-full',
                    current ? 'bg-cyan-400' : 'bg-transparent',
                  )}
                />
                <span className={cn('transition-colors duration-300', current ? 'text-mist-50' : 'text-mist-300')}>
                  <CodeLine text={line} />
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Memory diagram */}
      <div ref={diagramRef} className="relative mt-4 grid gap-3 md:grid-cols-2">
        {/* Arrows overlay */}
        <svg
          className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
          aria-hidden
          focusable="false"
        >
          <defs>
            {TONES.map((tone) => (
              <marker
                key={tone}
                id={`${uid}-arrow-${tone}`}
                viewBox="0 0 10 10"
                refX="8.5"
                refY="5"
                markerWidth="6.5"
                markerHeight="6.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill={TONE[tone].stroke} />
              </marker>
            ))}
          </defs>

          {paths.map((arrow) => {
            const stroke = TONE[arrow.tone].stroke;
            return (
              <g key={arrow.id}>
                <path
                  d={arrow.d}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeDasharray={arrow.dashed ? '5 5' : undefined}
                  markerEnd={`url(#${uid}-arrow-${arrow.tone})`}
                  opacity={0.95}
                />
                {arrow.flowing && (
                  <motion.path
                    d={arrow.d}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth={1.5}
                    strokeLinecap="round"
                    strokeDasharray="1 11"
                    initial={{ strokeDashoffset: 0, opacity: 0.55 }}
                    animate={{ strokeDashoffset: [0, -12] }}
                    transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}
                  />
                )}
                {arrow.label && (
                  <g>
                    <rect
                      x={arrow.lx - (arrow.label.length * 6.2 + 14) / 2}
                      y={arrow.ly - 9}
                      width={arrow.label.length * 6.2 + 14}
                      height={18}
                      rx={6}
                      fill="#0b0e14"
                      stroke={stroke}
                      strokeOpacity={0.5}
                    />
                    <text
                      x={arrow.lx}
                      y={arrow.ly + 3.5}
                      textAnchor="middle"
                      fontFamily='"JetBrains Mono Variable", ui-monospace, monospace'
                      fontSize={10}
                      fill={stroke}
                    >
                      {arrow.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>

        {/* Stack */}
        <div className="rounded-xl border border-white/10 bg-ink-900/70 p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-mist-300">
              <Layers size={12} className="text-cyan-400" aria-hidden /> Stack
            </span>
            <span className="text-[10px] text-mist-500">automatic storage · grows down</span>
          </div>
          <div className="space-y-2">
            {visual.frames.length === 0 && (
              <div className="rounded-md border border-dashed border-white/10 px-2 py-3 text-center font-mono text-[11px] text-mist-500">
                no live stack frames
              </div>
            )}
            {visual.frames.map((frame, fi) => (
              <div key={frame.name} className="rounded-lg border border-white/10 bg-ink-800/60 p-2">
                <div className="mb-2 flex items-center gap-1.5 font-mono text-[11px] text-mist-300">
                  <Box size={11} className="text-cyan-400" aria-hidden />
                  {frame.name}
                </div>
                {frame.vars.length === 0 ? (
                  <div className="rounded-md border border-dashed border-white/10 px-2 py-2 text-center font-mono text-[11px] text-mist-500">
                    {frame.note ?? 'no live locals'}
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <AnimatePresence initial={false}>
                      {frame.vars.map((variable) => (
                        <motion.div
                          key={variable.name}
                          initial={reduceMotion ? false : { opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={reduceMotion ? undefined : { opacity: 0 }}
                          transition={{ duration: 0.16 }}
                        >
                          <StackVarRow frameIndex={fi} variable={variable} getRef={getRef} />
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
                {frame.vars.length > 0 && frame.note && (
                  <div className="mt-2 font-mono text-[10px] text-mist-500">{frame.note}</div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Heap */}
        <div className="rounded-xl border border-white/10 bg-ink-900/70 p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-mist-300">
              <Cpu size={12} className="text-lime-400" aria-hidden /> Heap
            </span>
            <span className="text-[10px] text-mist-500">dynamic storage · lives until released</span>
          </div>
          {visual.heap.length === 0 ? (
            <div className="flex h-[calc(100%-2rem)] min-h-[76px] items-center justify-center rounded-md border border-dashed border-white/10 px-3 py-4 text-center font-mono text-[11px] text-mist-500">
              no heap allocations in this snippet
            </div>
          ) : (
            <div className="space-y-2">
              <AnimatePresence initial={false}>
                {visual.heap.map((block) => (
                  <motion.div
                    key={block.id}
                    initial={reduceMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={reduceMotion ? undefined : { opacity: 0 }}
                    transition={{ duration: 0.16 }}
                  >
                    <HeapBlockView block={block} getRef={getRef} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      {/* Caption */}
      <div className="mt-4 flex flex-col gap-2.5 rounded-xl border border-white/10 bg-ink-850/80 p-3 sm:flex-row sm:items-start sm:gap-4">
        <span className="inline-flex shrink-0 items-center self-start rounded-md border border-cyan-400/30 bg-cyan-400/10 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-cyan-200">
          Step {safeIndex + 1}
        </span>
        <div className="min-w-0 flex-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${active}-${safeIndex}`}
              initial={reduceMotion ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <p className="text-[13px] leading-relaxed text-mist-100 sm:text-sm">{visual.caption}</p>
              {note && (
                <div
                  className={cn(
                    'mt-2 inline-flex items-start gap-1.5 rounded-md border px-2 py-1 font-mono text-[11px] leading-snug',
                    TONE[note.tone].chip,
                  )}
                >
                  {note.tone === 'rose' ? (
                    <TriangleAlert size={13} className="mt-px shrink-0" aria-hidden />
                  ) : (
                    <Info size={13} className="mt-px shrink-0" aria-hidden />
                  )}
                  <span>{note.text}</span>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Controls */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" onClick={reset} className={iconButton} aria-label="Reset to first step" title="Reset">
          <RotateCcw size={15} aria-hidden />
        </button>
        <button
          type="button"
          onClick={goBack}
          disabled={safeIndex === 0}
          className={iconButton}
          aria-label="Previous step"
          title="Previous step"
        >
          <ChevronLeft size={17} aria-hidden />
        </button>
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? 'Pause animation' : 'Play animation'}
          className={cn(
            'inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60',
            playing
              ? 'border-cyan-400/50 bg-cyan-400/15 text-cyan-100'
              : 'border-white/10 bg-white/[0.03] text-mist-100 hover:border-cyan-400/40 hover:text-cyan-100',
          )}
        >
          {playing ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />}
          {playing ? 'Pause' : 'Play'}
        </button>
        <button
          type="button"
          onClick={goForward}
          disabled={atEnd}
          className={iconButton}
          aria-label="Next step"
          title="Next step"
        >
          <ChevronRight size={17} aria-hidden />
        </button>

        <div className="ml-auto flex items-center gap-1.5" role="group" aria-label="Jump to step">
          {steps.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setPlaying(false);
                setStepIndex(i);
              }}
              aria-label={`Go to step ${i + 1}`}
              aria-current={i === safeIndex ? 'step' : undefined}
              className={cn(
                'h-1.5 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60',
                i === safeIndex
                  ? 'w-5 bg-cyan-400'
                  : i < safeIndex
                    ? 'w-1.5 bg-cyan-400/50 hover:bg-cyan-300'
                    : 'w-1.5 bg-white/15 hover:bg-white/30',
              )}
            />
          ))}
        </div>
      </div>

      {/* Why this matters */}
      <div className="mt-4 flex items-start gap-2 rounded-xl border border-lime-400/20 bg-lime-400/[0.05] px-3 py-2.5">
        <Lightbulb size={14} className="mt-0.5 shrink-0 text-lime-300" aria-hidden />
        <p className="text-xs leading-relaxed text-mist-200">
          <span className="font-semibold text-lime-200">Why this matters: </span>
          {scenarioDef.why}
        </p>
      </div>

      {/* Legend */}
      {!compact && (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-mist-500">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-cyan-400" /> pointer / reference
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-lime-400" /> live object
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-violet-400" /> control block
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-400" /> freed / dangling
          </span>
        </div>
      )}
    </section>
  );
}
