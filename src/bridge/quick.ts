/// <reference types="vite/client"/>
import variant from "@jitl/quickjs-wasmfile-release-sync";
import wasm from "@jitl/quickjs-wasmfile-release-sync/wasm?url";
import { newQuickJSWASMModuleFromVariant, newVariant } from "quickjs-emscripten-core";
export const boot = newQuickJSWASMModuleFromVariant(
  newVariant(variant, { wasmLocation: new URL(wasm, self.location.href).href }),
);
