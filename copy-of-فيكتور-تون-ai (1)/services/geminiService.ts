import { GoogleGenAI } from "@google/genai";
import { CartoonStyle, CleanupOptions, BackgroundStyle } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getStylePrompt = (style: CartoonStyle): string => {
  switch (style) {
    case CartoonStyle.FLAT_VECTOR:
      return "Transform this image into a clean, flat vector art style illustration. Use bold, smooth outlines, vibrant solid colors, and minimal shading. Simplify details to look like a high-quality SVG icon or Adobe Illustrator vector art.";
    case CartoonStyle.LINE_ART:
      return "Transform this image into a minimalist vector line art style. Use clean, smooth, continuous black lines on a white background. Focus on the essential contours and defining features. No shading, gradients, or complex textures. The result should look like a professional pen-and-ink drawing, a coloring book page, or a laser-cut vector design.";
    case CartoonStyle.GEOMETRIC_ABSTRACTION:
      return "Transform this image into a Geometric Abstraction vector art style. Deconstruct the subject into clean, sharp geometric shapes (triangles, circles, polygons, rectangles). Use a limited, harmonious color palette with flat colors and no gradients. The result should look like a modern abstract vector composition or a low-poly illustration, maintaining the essence of the subject through shape simplification.";
    case CartoonStyle.SPORTS_ILLUSTRATION:
      return "Transform this image into a semi-realistic digital cartoon sports illustration. Use vibrant colors, clean line art, and dynamic shading. The style should look like high-quality sports marketing art or a digital character illustration with a balance between realism and stylization.";
    case CartoonStyle.GTA_STYLE:
      return "Transform this image into a Grand Theft Auto (GTA) loading screen art style. Use a digital painting aesthetic with semi-realistic proportions, heavy black outlines, smooth shading, high contrast, and vibrant, saturated colors. The subject should look heroic, cool, and stylized like high-quality video game concept art or sports caricature illustration.";
    case CartoonStyle.PIXAR_3D:
      return "Transform this image into a 3D Pixar-style cartoon character/scene. Soft lighting, cute proportions, high detail render, expressive features, and vibrant 3D animation aesthetic.";
    case CartoonStyle.ANIME:
      return "Transform this image into a high-quality Japanese anime style. Cell shading, dramatic lighting, detailed eyes, and traditional anime aesthetics similar to Studio Ghibli or modern shonen anime.";
    case CartoonStyle.COMIC_BOOK:
      return "Transform this image into a western comic book style. Heavy black ink outlines, halftone dot patterns, dramatic shadows, and bold pop-art colors.";
    case CartoonStyle.CYBERPUNK:
      return "Transform this image into a Cyberpunk Neon art style. Use high contrast, glowing neon lights (magenta, cyan, electric blue), futuristic cybernetic details, and a dark, gritty atmosphere. The subject should look edgier with a sci-fi tech aesthetic.";
    case CartoonStyle.GOTHIC_FANTASY:
      return "Transform this image into a Gothic Fantasy art style. Use a dark, moody color palette (deep blacks, crimsons, purples), dramatic lighting, and intricate, ornate details. The atmosphere should be mysterious, ethereal, and slightly melancholic, like a dark fantasy novel cover.";
    case CartoonStyle.WATERCOLOR:
      return "Transform this image into a Watercolor Sketch art style. Use soft, translucent color washes, visible brush strokes, and paper texture effects. The outlines should be loose and artistic, possibly with ink-like details. The overall look should be dreamy, expressive, and hand-painted.";
    default:
      return "Transform this image into a cartoon style.";
  }
};

const getIntensityPrompt = (intensity: number): string => {
  if (intensity <= 30) {
    return "Maintain high fidelity to the original photo. Apply the style very subtly, keeping realistic textures and lighting. The result should look like the original photo with a mild artistic filter.";
  } else if (intensity <= 60) {
    return "Balance the original photo's realism with the art style. Keep the subject recognizable but clearly stylized. Smooth out details but retain the core structure.";
  } else if (intensity <= 85) {
    return "Apply the art style strongly. Simplify details and textures significantly to match the chosen aesthetic. Exaggerate features slightly to fit the cartoon style.";
  } else {
    return "Maximize the stylization. Exaggerate features and fully abstract the image into the chosen art style. Prioritize the artistic look over photorealism.";
  }
};

const getBackgroundInstruction = (style: BackgroundStyle): string => {
    switch (style) {
        case BackgroundStyle.WHITE:
            return "Place the subject on a pure white background.";
        case BackgroundStyle.TRANSPARENT:
            return "Place the subject on a pure white background."; // AI generates rectangular images, white is standard for 'cutout' look
        case BackgroundStyle.GRADIENT_COOL:
            return "Place the subject on a soft, modern color gradient background (e.g., pastel blue to soft purple). The gradient should be smooth and aesthetic.";
        case BackgroundStyle.GRADIENT_WARM:
            return "Place the subject on a soft, warm color gradient background (e.g., peach to light pink). The gradient should be smooth and vibrant.";
        case BackgroundStyle.PATTERN:
            return "Place the subject on a subtle, minimalist geometric pattern background. The pattern should be faint and not distract from the main subject.";
        case BackgroundStyle.SOFT_PASTEL:
            return "Place the subject on a solid, soft pastel color background (e.g., cream, mint, or light beige). It should look clean, soothing, and aesthetic.";
        case BackgroundStyle.TECH_GRID:
            return "Place the subject on a futuristic technical grid background. Use thin, clean lines on a dark or neutral background to create a technical or blueprint aesthetic.";
        default:
            return "Place the subject on a simple, non-distracting background.";
    }
};

const getCleanupInstructions = (options: CleanupOptions): string => {
  const instructions = [];
  if (options.removeBackground) {
    instructions.push("Remove the original background completely.");
    instructions.push(getBackgroundInstruction(options.backgroundStyle || BackgroundStyle.WHITE));
    
    if (options.highPrecisionMask) {
      instructions.push("EXTREME ATTENTION TO EDGES: Perform a pixel-perfect isolation of the subject. Preserve every single strand of hair, fur, or fine detail at the edges. Ensure there are no jagged edges, halos, or artifacts between the subject and the new background. The cutout must be professional studio quality.");
    } else {
      instructions.push("Do not include any details from the original background.");
    }
  }
  
  if (options.removeWatermarks) {
    instructions.push("Ensure the generated image is completely free of any watermarks, text overlays, timestamps, or noise that might be present in the original.");
  }
  if (options.removeBrands) {
    instructions.push("Remove any visible brand logos, trademarks, text, or graphics from the subject's clothing, hats, or accessories. Make the clothing look plain and generic in the chosen style.");
  }
  return instructions.join(" ");
};

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const generateCartoonImage = async (
  imageBase64: string,
  mimeType: string,
  style: CartoonStyle,
  cleanupOptions: CleanupOptions,
  intensity: number = 75,
  isUpscale: boolean = false
): Promise<string> => {
  const base64Data = imageBase64.split(',')[1] || imageBase64;
  const stylePrompt = getStylePrompt(style);
  const intensityPrompt = getIntensityPrompt(intensity);
  const cleanupPrompt = getCleanupInstructions(cleanupOptions);
  
  let resolutionPrompt = "";
  if (isUpscale) {
    resolutionPrompt = "Generate this image in 4K ULTRA HD resolution. Focus on extreme sharpness, crystal clear details, and high-fidelity textures. The result should look like an 8x upscaled vector masterpiece.";
  }

  const finalPrompt = `${stylePrompt} ${intensityPrompt} ${cleanupPrompt} ${resolutionPrompt}`;

  // Switch to Pro model for Upscaling/High Quality, Flash for speed
  const modelName = isUpscale ? 'gemini-3-pro-image-preview' : 'gemini-2.5-flash-image';
  
  // Config for image size (Only supported in Pro models)
  const config: any = {};
  if (isUpscale) {
      config.imageConfig = {
          imageSize: '4K',
          aspectRatio: '1:1' // Defaulting to square for consistency in upscaling, or remove to let model decide based on input
      };
  }

  let attempts = 0;
  let delay = 3000;

  while (true) { // Infinite loop until success or non-retriable error
    try {
      attempts++;
      console.log(`Attempt ${attempts} using model: ${modelName}`);
      
      const response = await ai.models.generateContent({
        model: modelName,
        contents: {
          parts: [
            {
              inlineData: {
                data: base64Data,
                mimeType: mimeType,
              },
            },
            {
              text: finalPrompt,
            },
          ],
        },
        config: isUpscale ? config : undefined
      });

      // Check for image in response
      const parts = response.candidates?.[0]?.content?.parts;
      if (parts) {
        for (const part of parts) {
          if (part.inlineData && part.inlineData.data) {
             return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
          }
        }
      }

      throw new Error("لم يتم إرجاع أي صورة من النموذج. حاول مرة أخرى.");

    } catch (error: any) {
      const isQuotaError = error.status === 429 || 
                           (error.error && error.error.code === 429) ||
                           error.message?.includes('429') || 
                           error.message?.includes('RESOURCE_EXHAUSTED') ||
                           error.message?.includes('quota');

      if (isQuotaError) {
         console.warn(`Attempt ${attempts} failed with quota error. Retrying in ${delay}ms...`);
         await sleep(delay);
         // Cap delay at 60 seconds to avoid waiting too long between retries in an infinite loop
         delay = Math.min(delay * 1.5, 60000); 
         continue;
      }

      console.error("Gemini API Error:", error);
      
      // Throw error if it is NOT a quota error
      throw new Error(error.message || "فشل تحويل الصورة. يرجى التحقق من المفتاح أو المحاولة لاحقاً.");
    }
  }
};

/**
 * Generates raw SVG code from the raster image using a multimodal model.
 */
export const generateSvgCode = async (imageBase64: string): Promise<string> => {
    const base64Data = imageBase64.split(',')[1] || imageBase64;
    // Using a Flash model for multimodal understanding and code generation
    const modelName = 'gemini-2.5-flash';

    const prompt = `
        Act as a professional SVG vector artist. 
        Analyze the attached image and recreate it as a high-quality, standalone SVG file.
        
        Requirements:
        1. Use <path>, <rect>, <circle>, <polygon> elements.
        2. Use strictly hex color codes.
        3. Do NOT use the <image> tag to simply embed the input image. You must trace/draw it using vector shapes.
        4. Simplify complex details into clean geometric or smooth shapes suitable for vector art.
        5. Return ONLY the raw SVG code. Do not wrap it in markdown code blocks (e.g., no \`\`\`xml).
        6. Ensure the SVG has a viewBox matching the approximate aspect ratio.
    `;

    try {
        const response = await ai.models.generateContent({
            model: modelName,
            contents: {
                parts: [
                    { inlineData: { data: base64Data, mimeType: 'image/png' } }, // Assuming PNG/JPEG input
                    { text: prompt }
                ]
            }
        });

        let svgCode = response.text || "";
        
        // Basic cleanup if model ignores instructions and uses markdown
        svgCode = svgCode.replace(/```xml/g, '').replace(/```svg/g, '').replace(/```/g, '').trim();
        
        if (!svgCode.startsWith('<svg')) {
             // Fallback/Safety: If it doesn't look like SVG, throw
             throw new Error("Could not generate valid SVG code.");
        }

        return svgCode;
    } catch (error: any) {
        console.error("Vectorization Error:", error);
        throw new Error("فشل تحويل الصورة إلى فيكتور (SVG).");
    }
};