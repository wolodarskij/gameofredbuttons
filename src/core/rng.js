// Seeded random numbers. Each system draws from its own named stream.
// A new draw in one stream does not change the numbers of another stream.

// FNV-1a hash of a text, as an unsigned 32-bit integer.
function hashText(text) {
    let hash = 2166136261 >>> 0;
    for (let i = 0; i < text.length; i++) {
        hash ^= text.charCodeAt(i);
        hash = Math.imul(hash, 16777619) >>> 0;
    }
    return hash;
}

// Mulberry32 generator. Returns a function that gives numbers from 0 (included) to 1 (excluded).
export function mulberry32(seed) {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6D2B79F5) >>> 0;
        let value = state;
        value = Math.imul(value ^ (value >>> 15), value | 1);
        value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
        return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
}

export class RandomStreams {
    constructor(seed) {
        this.seed = seed >>> 0;
        this.streams = new Map();
    }

    // Returns the generator of the named stream, for example "fire", "doomsday" or "ai".
    stream(name) {
        let generator = this.streams.get(name);
        if (!generator) {
            generator = mulberry32((this.seed ^ hashText(name)) >>> 0);
            this.streams.set(name, generator);
        }
        return generator;
    }

    // Returns one number from 0 (included) to 1 (excluded) from the named stream.
    next(name) {
        return this.stream(name)();
    }

    // Returns one item of a list, drawn from the named stream.
    pick(name, list) {
        return list[Math.floor(this.next(name) * list.length)];
    }
}
