# StackJack Design Guidelines

## Design Approach
**Reference-Based Approach**: Drawing inspiration from the provided cutesy neo-brutalist design references, emphasizing playful, chunky elements with bold visual hierarchy and smooth animations.

## Core Design Elements

### A. Color Palette
**Primary Colors:**
- Background: 25 15% 95% (warm off-white)
- Card surfaces: 0 0% 100% (pure white)
- Primary accent: 15 85% 65% (warm peach/coral)
- Secondary accent: 200 25% 25% (dark blue-gray)
- Success: 140 60% 50% (green for wins)
- Danger: 0 70% 55% (red for losses)

**Dark Mode Support:**
- Background: 25 10% 8% (dark warm gray)
- Card surfaces: 25 8% 15% (dark card background)
- Text: 25 5% 90% (light warm text)

### B. Typography
**Font Family:** Inter (Google Fonts)
- **Display text:** Inter 800 (Extra Bold) for chip counts and dramatic numbers
- **Body text:** Inter 600 (Semi Bold) for buttons and labels  
- **Secondary text:** Inter 500 (Medium) for game info
- **Sizes:** Large chunky text (2xl-4xl) for mobile readability

### C. Layout System
**Spacing Units:** Tailwind spacing of 2, 4, 6, 8, 12, 16
- Mobile-first design with generous padding (p-6, p-8)
- Component spacing: gap-4, gap-6 for consistent rhythm
- Button heights: h-12, h-16 for touch-friendly interaction

### D. Component Library

**Cards:**
- Rounded corners (rounded-xl)
- Thick black borders (border-4 border-black)
- Drop shadows for depth
- Smooth dealing animations (transform transitions)

**Buttons:**
- Chunky, pill-shaped design (rounded-full)
- Thick borders and bold text
- Large touch targets (min h-12)
- Neo-brutalist shadow effects
- Material Icons for actions

**Game Layout:**
- Hands counter: Top right, bold typography
- Stack amount: Bottom left, prominent display
- Action buttons: Bottom center, horizontally arranged
- Card areas: Center focus with dealing animations

**Status Displays:**
- Chip count in chunky rounded containers
- Progressive betting indicator
- Game state messages with playful typography

### E. Animations
**Card Dealing:**
- Smooth slide-in transitions (duration-500)
- Staggered timing for multiple cards
- Subtle scale effects on card appearance
- Flip animations for reveal states

**Interaction Feedback:**
- Button press animations (scale-95)
- Chip movement animations
- Win/loss celebration effects
- Smooth state transitions

## Mobile Optimization
- Touch-first interface design
- Large, accessible button sizing
- Optimized for portrait orientation
- Swipe-friendly card interactions
- Clear visual hierarchy for small screens

## Visual Personality
Cutesy neo-brutalism with playful chunky elements, warm color palette, and smooth animations that make the blackjack experience feel approachable and fun while maintaining the strategic depth of the game.