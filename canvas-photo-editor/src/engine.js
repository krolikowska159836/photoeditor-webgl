// ==========================================
// PHOTOEDITOR PRO 8.0
// Full WebGL2 Engine
// ==========================================

import { vertexShaderSource, fragmentShaderSource } from "./shaders.js";

export class PhotoEngine {

    constructor(canvas){
        this.canvas = canvas;
this.gl = canvas.getContext("webgl2");

        if(!this.gl){
            alert("WebGL2 not supported");
            return;
        }

        this.init();
    }

    init(){

        const gl = this.gl;

        const vs = this.createShader(gl.VERTEX_SHADER, vertexShaderSource);
        const fs = this.createShader(gl.FRAGMENT_SHADER, fragmentShaderSource);

        this.program = this.createProgram(vs, fs);

        gl.useProgram(this.program);
        // ===== TEXTURE UNIFORM BIND =====
const imageLocation = gl.getUniformLocation(this.program, "u_image");
gl.uniform1i(imageLocation, 0); // texture unit 0

        // ===== FULLSCREEN QUAD =====

        const vertices = new Float32Array([
            -1, -1,  0, 0,
             1, -1,  1, 0,
            -1,  1,  0, 1,
            -1,  1,  0, 1,
             1, -1,  1, 0,
             1,  1,  1, 1
        ]);

        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

        const a_position = gl.getAttribLocation(this.program, "a_position");
        const a_texCoord = gl.getAttribLocation(this.program, "a_texCoord");

        gl.enableVertexAttribArray(a_position);
        gl.vertexAttribPointer(a_position, 2, gl.FLOAT, false, 16, 0);

        gl.enableVertexAttribArray(a_texCoord);
        gl.vertexAttribPointer(a_texCoord, 2, gl.FLOAT, false, 16, 8);

        // ===== TEXTURE =====

        this.texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, this.texture);

        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

        // ===== UNIFORMS =====

        this.uniforms = {};

        const uniformNames = [
            "u_exposure","u_contrast","u_highlights","u_shadows",
            "u_whites","u_blacks","u_temperature","u_tint",
            "u_vibrance","u_saturation",

            "u_hslRed","u_hslOrange","u_hslYellow","u_hslGreen",
            "u_hslAqua","u_hslBlue","u_hslPurple","u_hslMagenta",

            

            "u_curveStrength",

            "u_vignetteAmount","u_vignetteFeather",

            "u_grainAmount","u_grainSize",

            "u_clarity","u_texture","u_dehaze",

            "u_bwEnabled","u_bwMix"
        ];

        uniformNames.forEach(name=>{
            this.uniforms[name] = gl.getUniformLocation(this.program, name);
        });

        this.imageLoaded = false;
    }

    // ====================================================
    // IMAGE LOAD
    // ====================================================

    loadImage(img){

        const gl = this.gl;

        this.canvas.width = img.width;
        this.canvas.height = img.height;

        gl.viewport(0,0,img.width,img.height);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.texture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            img
        );

        this.imageLoaded = true;
    }

    // ====================================================
    // RENDER
    // ====================================================

    render(settings){

        if(!this.imageLoaded) return;

        const gl = this.gl;

        gl.clearColor(0,0,0,1);
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.useProgram(this.program);

        // ===== BASIC =====
        gl.uniform1f(
  this.uniforms["u_exposure"],
   (settings.exposure || 0) / 200.0
);

        gl.uniform1f(this.uniforms["u_contrast"], (settings.contrast || 0)/100);
        gl.uniform1f(this.uniforms["u_highlights"], (settings.highlights || 0)/100);
        gl.uniform1f(this.uniforms["u_shadows"], (settings.shadows || 0)/100);
        gl.uniform1f(this.uniforms["u_whites"], (settings.whites || 0)/100);
        gl.uniform1f(this.uniforms["u_blacks"], (settings.blacks || 0)/100);
        gl.uniform1f(this.uniforms["u_temperature"], (settings.temperature || 0)/100);
        gl.uniform1f(this.uniforms["u_tint"], (settings.tint || 0)/100);
        gl.uniform1f(this.uniforms["u_vibrance"], (settings.vibrance || 0)/100);
        gl.uniform1f(this.uniforms["u_saturation"], (settings.saturation || 0)/100);

       // ===== HSL  =====
function safeVec3(v) {
  if (!Array.isArray(v)) return [0,0,0];
  return [
    Number.isFinite(v[0]) ? v[0] : 0,
    Number.isFinite(v[1]) ? v[1] : 0,
    Number.isFinite(v[2]) ? v[2] : 0
  ];
}

gl.uniform3fv(this.uniforms["u_hslRed"], safeVec3(settings.hslRed));
gl.uniform3fv(this.uniforms["u_hslOrange"], safeVec3(settings.hslOrange));
gl.uniform3fv(this.uniforms["u_hslYellow"], safeVec3(settings.hslYellow));
gl.uniform3fv(this.uniforms["u_hslGreen"], safeVec3(settings.hslGreen));
gl.uniform3fv(this.uniforms["u_hslAqua"], safeVec3(settings.hslAqua));
gl.uniform3fv(this.uniforms["u_hslBlue"], safeVec3(settings.hslBlue));
gl.uniform3fv(this.uniforms["u_hslPurple"], safeVec3(settings.hslPurple));
gl.uniform3fv(this.uniforms["u_hslMagenta"], safeVec3(settings.hslMagenta));
        
        // ===== TONE CURVE =====
        gl.uniform1f(this.uniforms["u_curveStrength"], settings.curveStrength || 0);

        // ===== VIGNETTE =====
        gl.uniform1f(this.uniforms["u_vignetteAmount"], settings.vignetteAmount || 0);
        gl.uniform1f(this.uniforms["u_vignetteFeather"], settings.vignetteFeather || 0);

        // ===== GRAIN =====
        gl.uniform1f(this.uniforms["u_grainAmount"], settings.grainAmount || 0);
        gl.uniform1f(this.uniforms["u_grainSize"], settings.grainSize || 1);

        // ===== NEW CONTROLS =====
        gl.uniform1f(this.uniforms["u_clarity"], (settings.clarity || 0) / 100);
        gl.uniform1f(this.uniforms["u_texture"], (settings.texture || 0) / 100);
        gl.uniform1f(this.uniforms["u_dehaze"], (settings.dehaze || 0) / 100);

        // ===== B&W =====
        gl.uniform1f(this.uniforms["u_bwEnabled"], settings.bwEnabled ? 1.0 : 0.0);
        gl.uniform3fv(this.uniforms["u_bwMix"], settings.bwMix || [0.33,0.33,0.33]);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    // ====================================================
    // SHADER HELPERS
    // ====================================================

    createShader(type, source){

        const gl = this.gl;

        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);

        if(!gl.getShaderParameter(shader, gl.COMPILE_STATUS)){
            console.error(gl.getShaderInfoLog(shader));
            gl.deleteShader(shader);
            return null;
        }

        return shader;
    }

    createProgram(vs, fs){

        const gl = this.gl;

        const program = gl.createProgram();
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);

        if(!gl.getProgramParameter(program, gl.LINK_STATUS)){
            console.error(gl.getProgramInfoLog(program));
            gl.deleteProgram(program);
            return null;
        }

        return program;
    }
}