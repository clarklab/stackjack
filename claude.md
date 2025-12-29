# StackJack House Rules

This document tracks all custom house rules implemented in StackJack that deviate from standard blackjack gameplay.

## Active House Rules

### 1. Auto-Win at 21
**Status:** Active  
**Implemented:** December 2024

When a player hits exactly 21 (not a blackjack), they automatically win without needing to Stand. This provides instant gratification and keeps the game moving quickly.

- Triggers on any hand that reaches exactly 21 after hitting
- Pays out 1:1 (plus original bet back = 2x total)
- Player hand is immediately resolved and marked as won
- Plays special sound effect: `player-21.mp3`

### 2. Triple After Blackjack
**Status:** Active  
**Implemented:** October 2025

After winning with a blackjack, players unlock a special "Triple" action on their very next hand that allows them to triple their bet instead of doubling.

- Unlocked by winning any hand with a blackjack
- Available for exactly one hand after the blackjack win
- Replaces the "Double" button when available
- Requires 2x current bet in chip stack (to place the additional 2x chips)
- If player cannot afford the triple (insufficient chips), the regular "Double" button is shown instead
- Bonus is consumed after any action (hit, stand, double, triple, or split)
- Does not carry over to split hands

### 3. Escalating Blackjack Payouts
**Status:** Active  
**Implemented:** October 2025

Player blackjacks pay progressively higher amounts as they accumulate during a game session:

- **1st Blackjack:** Standard 3:2 payout (1.5x bet + original = 2.5x total)
- **2nd Blackjack:** Standard 3:2 payout (1.5x bet + original = 2.5x total)  
- **3rd+ Blackjacks:** Enhanced 3:1 payout (3x bet + original = 4x total)

The blackjack counter (`userBlackjacks`) tracks all player blackjack wins during the current game session and resets only when:
- Player runs out of chips (game over)
- Player manually resets the game

Push scenarios (both player and dealer have blackjack) do not increment the counter.

### 4. Enhanced Split Logic
**Status:** Active  
**Implemented:** December 2024

Players can split any two 10-value cards, even if the ranks don't match exactly.

- Standard rule: Can split matching ranks (e.g., two 8s, two Queens)
- Enhanced rule: Can also split mixed 10-value cards (e.g., 10 and Jack, Queen and King)
- Makes splitting more accessible and strategic

### 5. No Surrender
**Status:** Active (via removal)  
**Implemented:** December 2024

The surrender option has been completely removed from the game for streamlined gameplay.

- Players cannot surrender their hand
- Simplifies decision-making
- Keeps game flow fast and engaging

## Inactive/Removed House Rules

None currently.

## Standard Blackjack Rules Preserved

These standard rules remain unchanged:
- Dealer hits on soft 17
- Blackjack pays 3:2 (for first two blackjacks, then 3:1 for subsequent)
- Insurance pays 2:1
- Double down available on any first two cards
- Split requires matching value cards (or any 10-value cards per house rule #4)
- Dealer peeks for blackjack when showing Ace or 10-value card
