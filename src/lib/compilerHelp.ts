/**
 * Plain-language steps to install a C++ compiler, based on the current OS.
 * The local runner needs g++ or clang++ on PATH to compile and run code.
 */

export type CompilerPlatform = 'mac' | 'windows' | 'linux' | 'other';

export interface CompilerStep {
  text: string;
  code?: string;
}

export interface CompilerHelp {
  platform: CompilerPlatform;
  heading: string;
  intro: string;
  steps: CompilerStep[];
}

export function detectCompilerPlatform(): CompilerPlatform {
  if (typeof navigator === 'undefined') return 'other';
  const ua = navigator.userAgent;
  if (/Mac/i.test(ua)) return 'mac';
  if (/Win/i.test(ua)) return 'windows';
  if (/Linux/i.test(ua)) return 'linux';
  return 'other';
}

export function compilerHelp(platform: CompilerPlatform = detectCompilerPlatform()): CompilerHelp {
  if (platform === 'mac') {
    return {
      platform,
      heading: 'Install the Xcode Command Line Tools',
      intro: 'They include clang++, the C++ compiler FORGE uses on macOS.',
      steps: [
        { text: 'Open the Terminal app.' },
        { text: 'Run this command and wait for the install to finish:', code: 'xcode-select --install' },
        { text: 'Press Check again below. If it still says missing, restart FORGE.' },
      ],
    };
  }
  if (platform === 'windows') {
    return {
      platform,
      heading: 'Install a C++ compiler (MinGW-w64 g++)',
      intro: 'MSYS2 installs g++ for Windows. FORGE finds it when it is on your PATH.',
      steps: [
        { text: 'Open PowerShell as Administrator and run:', code: 'winget install --id MSYS2.MSYS2' },
        { text: 'Open the "MSYS2 UCRT64" app from the Start menu and run:', code: 'pacman -S --needed mingw-w64-ucrt-x86_64-gcc' },
        { text: 'Add this folder to your PATH: C:\\msys64\\ucrt64\\bin' },
        { text: 'Close and reopen FORGE, then press Check again.' },
      ],
    };
  }
  if (platform === 'linux') {
    return {
      platform,
      heading: 'Install a C++ compiler',
      intro: 'Install g++ or clang++ with your package manager.',
      steps: [
        { text: 'Debian or Ubuntu, open a terminal and run:', code: 'sudo apt install build-essential' },
        { text: 'Fedora, run:', code: 'sudo dnf groupinstall "Development Tools"' },
        { text: 'Press Check again below.' },
      ],
    };
  }
  return {
    platform,
    heading: 'Install a C++ compiler',
    intro: 'FORGE needs g++ or clang++ on your PATH to compile and run code.',
    steps: [{ text: 'Install g++ or clang++ for your system, then restart FORGE and press Check again.' }],
  };
}
