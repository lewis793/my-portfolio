---
title: Building a mini desktop for my portfolio
date: 2026-11-30
summary: How the windows on my home page open, drag, stack and fit on a phone.
project: portfolio
tools: React, GSAP, Vite, CSS
---

The top of my portfolio is a small desktop. There's a menu bar with a clock set to UK time, an icon for each of my projects, and windows that show a live drawing of each one. You can drag them around, click one to bring it to the front, and close them.

I wanted the first thing you see to be the work itself, drawn in each project's own colours, rather than a headline and a stock illustration. A desktop was the most natural way to show several projects at once and let you poke at them.

This is the real thing, running inside this post. Open, drag and close a few windows before reading on.

::demo desktop

Here's how it works.

## Positions are fractions, not pixels

Each window stores where it sits as a fraction of the desktop: `x: 0.3` means 30% of the way across. The desktop scales with the page, so the windows keep their layout at any width without me recalculating anything on resize.

There's one catch. A window near the right edge can poke out when the desktop gets narrower. The fix is a CSS `min()` on its left edge, so it never goes further right than the desktop's width minus its own:

```css
left: min(30%, 100% - var(--win-w) * 100%);
```

## Windows grow out of their icon

When you open a window, it shouldn't just appear. It starts at the icon you clicked and grows into place.

To do that, I let the window render in its final position first, then measure two boxes: the icon's and the window's. The difference between their centres is how far the window has to travel. GSAP starts the window there, at 15% of its size and invisible, and animates it to its real place over 0.6 seconds. Closing is the reverse, but quicker: it shrinks a little and fades out in about a fifth of a second.

## Bringing a window to the front

Every window has a `z-index`. There's a single counter that only ever goes up, and clicking a window gives it the next number. It's simpler than re-sorting the windows every time, and since nobody is going to click ten thousand times, the number never gets out of hand.

The top window also gets a stronger shadow and a darker title, so you can tell which one is in front.

## Dragging

You drag a window by its title bar. On pointer down, I note where in the title bar you grabbed it, capture the pointer so the drag doesn't drop if you move fast, and then on each move work out the new position as a fraction of the desktop again.

The position is clamped so a window can't leave the desktop or slide under the menu bar. And a press on the close button doesn't start a drag.

## The headline talks to the desktop

The headline above the desktop says I build "AI products, apps and games". Hovering over one of those words opens or raises the matching window.

The headline's letters are split up for an animation, which rebuilds the headline's HTML, so I can't attach listeners to the words directly. Instead, one listener on the whole headline works out which word you're over and sends a small custom event. The desktop listens for that event and opens the window. Neither part needs to know how the other is built.

## On a phone

A 16:9 desktop is far too small to drag windows around on a phone. So below 640 pixels wide, it changes shape:

- only one window is open at a time, at full width;
- the icons become a dock along the bottom, with a dot under the open app;
- dragging is turned off, so scrolling the page works as you'd expect.

It's the same component and the same state, laid out differently.

## Contact me

The last icon used to scroll you down to the contact form at the bottom of the page. Now it opens a small "Contact me" window with the form inside it, so you can message me without leaving the desktop. It's the same form as at the bottom of the page, just laid out to fit a window.

## Reduced motion

If your system asks for reduced motion, windows open and close instantly and the drawings show their finished state instead of looping. Everything still works. It just doesn't move.

## What I'd do next

I'd like windows to remember where you left them, and to add keyboard shortcuts to move between them. For now it does what I wanted: on a first visit, you can try out my projects instead of reading about them.
