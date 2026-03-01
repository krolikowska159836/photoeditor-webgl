export function parseXMP(xmpText) {

    try {

        const parser = new DOMParser();
        const xml = parser.parseFromString(xmpText, "application/xml");

let desc = xml.getElementsByTagName("rdf:Description")[0];

if (!desc) {
    const all = xml.getElementsByTagName("*");
    for (let el of all) {
        if (el.nodeName.endsWith("Description")) {
            desc = el;
            break;
        }
    }
}

if (!desc) {
    console.error("Nie znaleziono rdf:Description");
    return null;
}

        const get = (name, fallback = 0) => {
            const val =
                desc.getAttribute(name) ??
                desc.getAttribute(name.replace("crs:", ""));
            return val !== null ? parseFloat(val) : fallback;
        };

        const norm100 = v => v / 100;

        return {

            exposure: get("crs:Exposure2012"),
            contrast: get("crs:Contrast2012"),
            highlights: get("crs:Highlights2012"),
            shadows: get("crs:Shadows2012"),
            whites: get("crs:Whites2012"),
            blacks: get("crs:Blacks2012"),
            temperature: get("crs:Temperature"),
            tint: get("crs:Tint"),
            vibrance: get("crs:Vibrance"),
            saturation: get("crs:Saturation"),

            clarity: get("crs:Clarity2012"),
            texture: get("crs:Texture"),
            dehaze: get("crs:Dehaze"),

            hslRed: [
                norm100(get("crs:HueAdjustmentRed")) / 2,
                norm100(get("crs:SaturationAdjustmentRed")),
                norm100(get("crs:LuminanceAdjustmentRed"))
            ],

            hslOrange: [
                norm100(get("crs:HueAdjustmentOrange")) / 2,
                norm100(get("crs:SaturationAdjustmentOrange")),
                norm100(get("crs:LuminanceAdjustmentOrange"))
            ],

            hslYellow: [
                norm100(get("crs:HueAdjustmentYellow")) / 2,
                norm100(get("crs:SaturationAdjustmentYellow")),
                norm100(get("crs:LuminanceAdjustmentYellow"))
            ],

            hslGreen: [
                norm100(get("crs:HueAdjustmentGreen")) / 2,
                norm100(get("crs:SaturationAdjustmentGreen")),
                norm100(get("crs:LuminanceAdjustmentGreen"))
            ],

            hslAqua: [
                norm100(get("crs:HueAdjustmentAqua")) / 2,
                norm100(get("crs:SaturationAdjustmentAqua")),
                norm100(get("crs:LuminanceAdjustmentAqua"))
            ],

            hslBlue: [
                norm100(get("crs:HueAdjustmentBlue")) / 2,
                norm100(get("crs:SaturationAdjustmentBlue")),
                norm100(get("crs:LuminanceAdjustmentBlue"))
            ],

            hslPurple: [
                norm100(get("crs:HueAdjustmentPurple")) / 2,
                norm100(get("crs:SaturationAdjustmentPurple")),
                norm100(get("crs:LuminanceAdjustmentPurple"))
            ],

            hslMagenta: [
                norm100(get("crs:HueAdjustmentMagenta")) / 2,
                norm100(get("crs:SaturationAdjustmentMagenta")),
                norm100(get("crs:LuminanceAdjustmentMagenta"))
            ],

        

            vignetteAmount: Math.abs(norm100(get("crs:PostCropVignetteAmount"))),
            vignetteFeather: norm100(get("crs:PostCropVignetteFeather")),

            grainAmount: norm100(get("crs:GrainAmount")),
            grainSize: get("crs:GrainSize")

        };

    } catch (err) {
        console.error("Błąd parsowania XMP:", err);
        return null;
    }
}