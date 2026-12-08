import {defineConfig} from 'vite';
import {fileURLToPath,URL} from 'node:url';
export default defineConfig({resolve:{alias:{'papercraft':fileURLToPath(new URL('./vendor',import.meta.url))}},server:{host:'0.0.0.0',port:3000,strictPort:true,allowedHosts:true}});
