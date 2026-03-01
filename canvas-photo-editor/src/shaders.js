export const vertexShaderSource = `#version 300 es
precision highp float;

in vec2 a_position;
in vec2 a_texCoord;

out vec2 v_uv;

void main(){
    v_uv = a_texCoord;
    gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

export const fragmentShaderSource = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform sampler2D u_image;

// BASIC
uniform float u_exposure;
uniform float u_contrast;
uniform float u_highlights;
uniform float u_shadows;
uniform float u_whites;
uniform float u_blacks;
uniform float u_temperature;
uniform float u_tint;
uniform float u_vibrance;
uniform float u_saturation;

// HSL
uniform vec3 u_hslRed;
uniform vec3 u_hslOrange;
uniform vec3 u_hslYellow;
uniform vec3 u_hslGreen;
uniform vec3 u_hslAqua;
uniform vec3 u_hslBlue;
uniform vec3 u_hslPurple;
uniform vec3 u_hslMagenta;


// TONE CURVE
uniform float u_curveStrength;

// VIGNETTE
uniform float u_vignetteAmount;
uniform float u_vignetteFeather;

// GRAIN
uniform float u_grainAmount;
uniform float u_grainSize;

// CLARITY / TEXTURE / DEHAZE
uniform float u_clarity;
uniform float u_texture;
uniform float u_dehaze;

// BW
uniform float u_bwEnabled;
uniform vec3 u_bwMix;

// ================= COLOR SPACE =================

vec3 toLinear(vec3 c){
    return mix(
        c / 12.92,
        pow((c + 0.055) / 1.055, vec3(2.4)),
        step(vec3(0.04045), c)
    );
}

vec3 toSRGB(vec3 c){
    return mix(
        c * 12.92,
        1.055 * pow(c, vec3(1.0/2.4)) - 0.055,
        step(vec3(0.0031308), c)
    );
}
float luminance(vec3 c){ return dot(c, vec3(0.2126,0.7152,0.0722)); }

// ================= BASIC =================

vec3 applyExposure(vec3 c){ 
    return c * (1.0 + u_exposure);
}


vec3 applyContrast(vec3 c){

    if(abs(u_contrast) < 0.0001)
        return c;

    float contrast = u_contrast * 0.6;
    return mix(vec3(0.5), c, 1.0 + contrast);
}

vec3 applyHighlightsShadows(vec3 c){

    if(abs(u_shadows) < 0.0001 && abs(u_highlights) < 0.0001)
        return c;

    float l = luminance(c);

    if(l < 0.5){
        float shadowWeight = 1.0 - smoothstep(0.0, 0.5, l);
        c += shadowWeight * u_shadows * 0.35;
    }

    if(l > 0.5){
        float highlightWeight = smoothstep(0.5, 1.0, l);
        c -= highlightWeight * u_highlights * 0.35;
    }

    return c;
}
vec3 applyWhitesBlacks(vec3 c){
    c += u_whites * 0.15;
    c -= u_blacks * 0.15;
    return c;
}

vec3 applyTempTint(vec3 c){
    c.r += u_temperature * 0.15;
    c.b -= u_temperature * 0.15;
    c.g += u_tint * 0.10;
    return c;
}

vec3 applySaturation(vec3 c){

    if(abs(u_saturation) < 0.0001 && abs(u_vibrance) < 0.0001)
        return c;

    float l = luminance(c);
    float maxChannel = max(max(c.r, c.g), c.b);
    float minChannel = min(min(c.r, c.g), c.b);
    float currentSat = maxChannel - minChannel;

    float satFactor = 1.0 + u_saturation;
    float vibranceWeight = 1.0 - currentSat;
    float vibFactor = 1.0 + u_vibrance * vibranceWeight;

    return mix(vec3(l), c, satFactor * vibFactor);
}
// ================= HSL =================

vec3 rgb2hsl(vec3 c){

    float maxc = max(max(c.r, c.g), c.b);
    float minc = min(min(c.r, c.g), c.b);
    float l = (maxc + minc) * 0.5;

    float s = 0.0;
    float h = 0.0;

    if(maxc != minc){

        float d = maxc - minc;

        s = l > 0.5 ? d / (2.0 - maxc - minc) : d / (maxc + minc);

        if(maxc == c.r)
            h = (c.g - c.b) / d + (c.g < c.b ? 6.0 : 0.0);
        else if(maxc == c.g)
            h = (c.b - c.r) / d + 2.0;
        else
            h = (c.r - c.g) / d + 4.0;

        h /= 6.0;
    }

    return vec3(h, s, l);
}

float hue2rgb(float p, float q, float t){

    if(t < 0.0) t += 1.0;
    if(t > 1.0) t -= 1.0;

    if(t < 1.0/6.0) return p + (q - p) * 6.0 * t;
    if(t < 1.0/2.0) return q;
    if(t < 2.0/3.0) return p + (q - p) * (2.0/3.0 - t) * 6.0;

    return p;
}

vec3 hsl2rgb(vec3 hsl){

    float h = hsl.x;
    float s = hsl.y;
    float l = hsl.z;

    float r, g, b;

    if(s == 0.0){
        r = g = b = l;
    } else {
        float q = l < 0.5 ? l * (1.0 + s) : l + s - l * s;
        float p = 2.0 * l - q;

        r = hue2rgb(p, q, h + 1.0/3.0);
        g = hue2rgb(p, q, h);
        b = hue2rgb(p, q, h - 1.0/3.0);
    }

    return vec3(r,g,b);
}

vec3 applyHSL(vec3 color){

    vec3 hsl = rgb2hsl(color);
    float hueDeg = hsl.x * 360.0;

    vec3 adj = vec3(0.0);

    if(hueDeg < 20.0 || hueDeg > 340.0) adj = u_hslRed;
    else if(hueDeg < 50.0) adj = u_hslOrange;
    else if(hueDeg < 80.0) adj = u_hslYellow;
    else if(hueDeg < 140.0) adj = u_hslGreen;
    else if(hueDeg < 190.0) adj = u_hslAqua;
    else if(hueDeg < 250.0) adj = u_hslBlue;
    else if(hueDeg < 300.0) adj = u_hslPurple;
    else adj = u_hslMagenta;

  hsl.x = fract(hsl.x + adj.x);
hsl.y = clamp(hsl.y + adj.y, 0.0, 1.0);
hsl.z = clamp(hsl.z + adj.z, 0.0, 1.0);

    return hsl2rgb(hsl);
}

// ================= TONE =================

vec3 toneCurve(vec3 c){
    vec3 x = max(vec3(0.0), c - 0.004);
    vec3 filmic = (x*(6.2*x + 0.5)) / (x*(6.2*x + 1.7) + 0.06);
    return mix(c, filmic, u_curveStrength);
}


// ================= LOCAL =================

vec3 applyClarity(vec3 c){
    float l = luminance(c);
    float contrastBoost = (l - 0.5) * u_clarity * 0.5;
    return c + contrastBoost;
}

vec3 applyTexture(vec3 c){
    float detail = (c.r + c.g + c.b) / 3.0;
    float micro = (detail - 0.5) * u_texture * 0.3;
    return c + micro;
}

vec3 applyDehaze(vec3 c){

    if(abs(u_dehaze) < 0.0001)
        return c;

    float l = luminance(c);
    float midContrast = (l - 0.5) * u_dehaze * 0.8;
    c += midContrast;

    float maxChannel = max(max(c.r, c.g), c.b);
    float minChannel = min(min(c.r, c.g), c.b);
    float sat = maxChannel - minChannel;

    c *= 1.0 + u_dehaze * 0.15 * (1.0 - sat);

    return c;
}
// ================= VIGNETTE =================

vec3 applyVignette(vec3 c){
    vec2 uv = v_uv - 0.5;
    float dist = length(uv);
    float vignette = smoothstep(0.8 - u_vignetteFeather, 0.8, dist);
    c *= 1.0 - vignette * u_vignetteAmount;
    return c;
}

// ================= GRAIN =================

float random(vec2 co){
    return fract(sin(dot(co.xy ,vec2(12.9898,78.233))) * 43758.5453);
}

vec3 applyGrain(vec3 c){
    float noise = random(v_uv * u_grainSize);
    c += (noise - 0.5) * u_grainAmount;
    return c;
}

// ================= MAIN =================
void main() {

    vec3 color = texture(u_image, v_uv).rgb;

    // KONWERSJA DO LINEAR
    color = toLinear(color);

    color = applyExposure(color);
    color = applyContrast(color);
    color = applyHighlightsShadows(color);
    color = applyWhitesBlacks(color);
    color = applyTempTint(color);
    color = applySaturation(color);
    color = applyHSL(color);
    color = toneCurve(color);
    color = applyClarity(color);
    color = applyTexture(color);
    color = applyDehaze(color);
    color = applyVignette(color);
    color = applyGrain(color);

   color = clamp(color, 0.0, 1.0);


if (u_bwEnabled > 0.5) {
    float gray = dot(color, u_bwMix);
    color = vec3(gray);
}

// POWRÓT DO SRGB
color = toSRGB(color);

outColor = vec4(color, 1.0);
}`;