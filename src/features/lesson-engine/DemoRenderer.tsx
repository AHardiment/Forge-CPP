import type { DemoSpec } from '@/types';
import { MemoryExplorer } from '@/features/visualisations/MemoryExplorer';
import {
  ArithmeticDemo,
  ArrayIndexDemo,
  BranchDemo,
  CompilePipelineDemo,
  ConversionDemo,
  LogicDemo,
  TypesDemo,
  VectorOpsDemo,
} from './demos/basicWidgets';
import { CallStackDemo, LoopDemo, PassByDemo } from './demos/flowWidgets';

/** Renders the interactive widget attached to a lesson demo step. */
export function DemoRenderer({ demo }: { demo: DemoSpec }) {
  switch (demo.widget) {
    case 'compilePipeline':
      return <CompilePipelineDemo />;
    case 'types':
      return <TypesDemo />;
    case 'arithmetic':
      return <ArithmeticDemo a={demo.a} b={demo.b} />;
    case 'conversion':
      return <ConversionDemo value={demo.value} />;
    case 'logic':
      return <LogicDemo />;
    case 'branch':
      return <BranchDemo kind={demo.kind} value={demo.value} />;
    case 'loop':
      return <LoopDemo mode={demo.mode} from={demo.from} to={demo.to} step={demo.step} n={demo.n} />;
    case 'callStack':
      return <CallStackDemo fn={demo.fn} n={demo.n} />;
    case 'passBy':
      return <PassByDemo fn={demo.fn} />;
    case 'arrayIndex':
      return <ArrayIndexDemo values={demo.values} />;
    case 'vectorOps':
      return <VectorOpsDemo initial={demo.initial} />;
    case 'memory':
      return <MemoryExplorer scenario={demo.scenario} compact />;
    default:
      return null;
  }
}
