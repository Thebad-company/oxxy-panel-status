# Oxxy.in - Design System & UI Theme

The visual direction for **Oxxy.in** conveys a feeling of being fresh, breathable, life-giving, and ultra-premium. The aesthetic draws inspiration from medical-grade precision combined with high-end luxury wellness.

## Global Metaphor
**"The Purest Breath."** 
Everything on the platform should visually reflect clarity, oxygen, and expansive space.

## Color Palette

### 1. Primary Tones
- **Oxxy Green**: `#10b981` (A vibrant, energetic emerald green commanding authority and trust)
- **Clear Mint**: `#d1fae5` (The lightest, softest green for expansive backgrounds)

### 2. Accents
- **Clinical White**: `#FFFFFF` (Aggressive use of stark white space for purity)
- **Pulse Coral**: `#FF4A5A` (Used extremely sparingly for critical call-to-actions or urgent errors, mimicking a heartbeat)

### 3. Neutrals (Text & Borders)
- **Graphite**: `#1A1D20` (For distinct, highly legible headers instead of pure black)
- **Mist Grey**: `#F3F4F6` (For cards, borders, and muted separations)

## Typography

- **Headings (Display)**: *Oswald* or *Plus Jakarta Sans*. Bold, tracked tightly, conveying strength and modernity.
- **Body Text**: *Inter* or *SF Pro Display*. Optimized for legibility, with a slightly loose line-height (`1.6` or `1.7`) feeling "breathable".

## UI Paradigms

1. **Airy Whitespace**: Double the normal padding and margins. Containers should never feel claustrophobic.
2. **Glassmorphism (Subtle)**: `backdrop-blur-md` combined with 50% opacity whites (`bg-white/50`) to create floating UI elements that mimic looking through clear glass over water.
3. **Breathing Animations**:
   - `Hero` elements and `Call-To-Actions` should utilize extremely slow, subtle `framer-motion` scaling (`scale: [1, 1.02, 1]`) matching the rhythm of a slow human breath (4-6 seconds per cycle).
   - Hover states should use `duration-500` transitions for elegant, unhurried interactions rather than snappy, sudden snaps.
4. **Imagery**: Abstract, fluid gradients, crystal-clear water motifs, and highly desaturated professional lifestyle photography with a cool temperature balance.
