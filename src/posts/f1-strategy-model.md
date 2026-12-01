---
title: What my F1 strategy model taught me about safety cars
date: 2026-11-30
summary: A pit strategy that looks slow on paper can be the right call once you count safety cars.
project: f1
---

My [F1 strategy model](https://lewis793.github.io/f1-strategy-model/) picks a pit strategy for any race: which tyres to start on, when to stop, and what to change to. I started it in a Jupyter notebook and it's grown into a Python model, a Rust engine and a website. The most interesting thing I learned building it is how much one safety car changes the answer.

## Step one: how fast is each tyre, lap by lap?

Everything starts with a model of lap time. For each lap, it predicts the lap time after taking out the effect of fuel, from:

- the driver's pace on the day, which shifts every strategy equally;
- the tyre compound and how many laps it has done;
- how far into the race it is, the track temperature, the circuit and the season;
- whether the car is stuck less than 1.5 seconds behind another one.

That last term matters more than I expected. A car stuck in dirty air loses time, and without that term the model blames the tyres for it.

It's a ridge regression, built in layers: tyre behaviour is estimated across all races, then for each season, circuit and race, and each layer is pulled back towards the one above it. So a circuit with only a few races of history borrows from everywhere else instead of guessing from very little data.

## Step two: the best plan if nothing goes wrong

With a predicted lap time for every compound, lap and tyre age, choosing the pit laps is an exact optimisation. For each sequence of compounds and each way of using the tyre sets a driver actually has left, dynamic programming finds the best laps to stop on.

The model also works out which tyre sets each driver has from the stints they ran in practice and qualifying that weekend. That explains 95% of the stints actually run in the 16 races I tested on.

## Step three: the race doesn't stay green

This is where it gets interesting. Safety cars change everything, because a pit stop under one costs much less. From the race data, a stop under a safety car costs 58% of a normal one, and 79% under a virtual safety car.

So the model scores each plan over about 100 scenarios: no safety car, or one starting on each lap, weighted by how likely that is at that circuit. In each scenario, the plan runs until the safety car comes out, then the rest of the race is re-planned with the cheaper stop, the tyres left and the stops left. That's what a pit wall does.

Silverstone shows why this matters. In the model's 2026 plan, if the race stays green, a medium-hard-hard two-stop is 17.2 seconds slower than the best one-stop. Count the safety cars and that gap shrinks to 5.5 seconds, because a two-stop is the plan that gains most from a cheap stop.

You can try it here. This is the model's real 2026 data: pick a race, then drag the safety car along it and watch the plans re-rank.

::demo f1

One finding surprised me: safety cars are 2.8 times more likely in the first few laps after lap 1 than later on, at every circuit. Start crashes, a bunched-up field and cold tyres all play a part.

## Making it fast enough for a website

Scoring around 100 scenarios, each with a re-plan, is slow in Python. So I rewrote the strategy maths in Rust. The same code compiles to a Python package and to WebAssembly for the website, which means the site can rerun a strategy in your browser in about 25 to 50 milliseconds.

To make sure the two versions agree, a test runs all 91 races in four configurations through both the Rust and the Python version and checks they agree to a millionth of a second. Rust ended up about 25 times faster.

## How good is it?

To test it fairly, I retrained the model before each dry race since 2025, using only the races before it, and then gave every finisher a strategy for their own tyre sets. That's 40 races and 692 drivers. Drivers whose real tyre plan matched the model's pick gained about 0.6 places more, from lap 1 to the finish, than drivers who started in the same place and didn't. That's observational, since teams pick strategies for reasons the model can't see, but it's evidence from real races rather than from the model checking itself. Matching only the starting tyre showed no such gain, so it's the whole plan that counts.

It's also overconfident, and I think that's the more useful result. When the model said a plan had about a 91% chance of being the best, it was right 66% of the time. Refitting the model on resampled races, to account for its own uncertainty, brought that to about 88% predicted against 78% actual. That's better, but still too sure of itself at the top. Each race's tyres vary more than my resampling captures.

## What I took from it

The best plan on paper and the best plan in a real race are often different, and the gap is mostly about keeping options open. A strategy that leaves you free to stop cheaply when a safety car comes out can beat one that's quicker if nothing happens.

The code is [on GitHub](https://github.com/lewis793/f1-strategy-model), and you can try the planner on the site: pick a race, add a safety car and watch the plans re-rank.
