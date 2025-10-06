// /lib/escposEncoder.ts

export class EscPosEncoder {
    private buffer: number[] = [];

    private readonly ESC = 0x1B;
    private readonly GS = 0x1D;

    // Helper to add bytes to the buffer
    private _add(data: number[] | Uint8Array): this {
        this.buffer.push(...data);
        return this;
    }

    // Initialize printer
    public initialize(): this {
        return this._add([this.ESC, 0x40]);
    }

    // Set text alignment
    public align(align: 'left' | 'center' | 'right'): this {
        const value = { 'left': 0, 'center': 1, 'right': 2 }[align];
        return this._add([this.ESC, 0x61, value]);
    }

    // Add text (basic implementation, assumes standard character set)
    public text(text: string): this {
        // In a real-world scenario, proper encoding to match the printer's
        // character table is needed. For simplicity, we convert to an array of char codes.
        const encoded = text.split('').map(char => char.charCodeAt(0));
        return this._add(encoded).feed(1);
    }
    
    // Feed n lines
    public feed(lines: number = 1): this {
        return this._add([this.ESC, 0x64, lines]);
    }

    // Cut paper
    public cut(mode: 'full' | 'partial' = 'full'): this {
        const value = mode === 'full' ? 0 : 1;
        return this._add([this.GS, 0x56, value]);
    }
    
    public feedAndCut(lines: number = 3): this {
        return this.feed(lines).cut();
    }

    /**
     * Prints an image from a canvas element.
     * This is a complex process that converts RGBA pixel data into a monochrome,
     * column-formatted raster bit image required by ESC/POS printers.
     */
    public image(canvas: HTMLCanvasElement, options: { align?: 'left' | 'center' | 'right'; highDensity?: boolean; } = {}): this {
        const { align = 'center', highDensity = true } = options;
        
        if (align !== 'left') {
            this.align(align);
        }

        const context = canvas.getContext('2d');
        if (!context) {
            throw new Error("Could not get 2D context from canvas");
        }
        
        const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
        const pixels = imageData.data;
        const width = canvas.width;
        const height = canvas.height;
        
        const threshold = 128;
        const bytes = new Uint8Array(width * height);

        // Convert RGBA to monochrome
        for (let i = 0; i < pixels.length; i += 4) {
            const r = pixels[i];
            const g = pixels[i + 1];
            const b = pixels[i + 2];
            const a = pixels[i + 3];
            const gray = 0.299 * r + 0.587 * g + 0.114 * b;
            
            // If pixel is not transparent and is dark enough, set it to black (1)
            bytes[i / 4] = (a > 128 && gray < threshold) ? 1 : 0;
        }
        
        const density = highDensity ? 1 : 0; // 0 for 8-dot, 1 for 24-dot density
        const verticalChunkSize = density === 0 ? 8 : 24;

        this._add([this.ESC, 0x33, 0]); // Set line spacing to 0

        // Process image in vertical slices
        for (let y = 0; y < height; y += verticalChunkSize) {
            this._add([this.ESC, 0x2A, 32 + density, width % 256, Math.floor(width / 256)]);
            
            for (let x = 0; x < width; x++) {
                for (let v = 0; v < verticalChunkSize / 8; v++) {
                    let slice = 0;
                    for (let b = 0; b < 8; b++) {
                        const yPos = y + (v * 8) + b;
                        if (yPos < height) {
                            const pixel = bytes[yPos * width + x];
                            slice |= pixel << (7 - b);
                        }
                    }
                    this._add([slice]);
                }
            }
            this._add([0x0A]); // Line feed
        }
        
        this._add([this.ESC, 0x32]); // Restore default line spacing
        
        if (align !== 'left') {
            this.align('left'); // Reset alignment
        }

        return this;
    }

    // Get the final command buffer as a Uint8Array
    public getBuffer(): Uint8Array {
        return new Uint8Array(this.buffer);
    }
}
