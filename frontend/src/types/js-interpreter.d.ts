
/**
 * Minimal TypeScript declarations for the js-interpreter npm package.
 * Runtime implementation: https://github.com/NeilFraser/JS-Interpreter
 */

declare module 'js-interpreter' {
  class Interpreter {
    constructor(
      code: string,
      initFunc?: (interpreter: Interpreter, globalObject: unknown) => void,
    );

    step(): boolean;

    createNativeFunction(
      nativeFunction: (...args: unknown[]) => unknown,
    ): unknown;

    createAsyncFunction<TArgs extends unknown[]>(
      nativeFunction: (
        ...args: [...TArgs, callback: (value: unknown) => void]
      ) => void,
    ): unknown;

    setProperty(
      object: unknown,
      name: string,
      value: unknown,
    ): void;
  }

  export default Interpreter;
}
