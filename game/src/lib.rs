//! The rules of Arms Full. Things fall towards the octopus's six arms, and
//! lifting an arm just as something reaches it catches it. This file knows
//! nothing about the page: `browser.rs` is the part the site talks to.
//!
//! All times are in milliseconds.

mod browser;

pub const ARMS: usize = 6;
/// How many drops end the game.
pub const DROPS: u32 = 3;
/// How long an arm stays up, and how long it then rests.
pub const UP: f32 = 240.0;
pub const REST: f32 = 320.0;
/// A raised arm catches things this close to arriving, or this late.
/// Together these must be shorter than REST, or hammering every arm would win.
const EARLY: f32 = 70.0;
const LATE: f32 = 110.0;
/// More than can ever be in the air at once.
pub const MOST: usize = 12;

/// Something on its way to an arm.
#[derive(Clone, Copy)]
pub struct Thing {
    pub id: u32,
    pub arm: usize,
    /// Time until it arrives. Below zero, it's slipping past.
    pub left: f32,
    /// How long the whole fall takes.
    pub trip: f32,
}

/// What just happened, one bit for each arm.
#[derive(Default)]
pub struct Events {
    pub caught: u32,
    pub dropped: u32,
}

#[derive(Clone, Copy)]
enum Arm {
    Ready,
    Up(f32),
    Resting(f32),
}

pub struct Game {
    dice: u32,
    arms: [Arm; ARMS],
    things: [Option<Thing>; MOST],
    until_next: f32,
    /// The last two arms used, so none is asked for again before it has rested.
    recent: [usize; 2],
    fallen: u32,
    score: u32,
    drops: u32,
}

impl Game {
    pub const fn new(seed: u32) -> Self {
        Game {
            // Spreads small seeds out. The dice would stay at zero if they started there.
            dice: seed.wrapping_mul(2_654_435_769) | 1 << 16,
            arms: [Arm::Ready; ARMS],
            things: [None; MOST],
            until_next: 500.0,
            recent: [ARMS; 2],
            fallen: 0,
            score: 0,
            drops: 0,
        }
    }

    pub fn score(&self) -> u32 {
        self.score
    }

    pub fn drops(&self) -> u32 {
        self.drops
    }

    pub fn over(&self) -> bool {
        self.drops >= DROPS
    }

    pub fn things(&self) -> impl Iterator<Item = &Thing> {
        self.things.iter().flatten()
    }

    pub fn is_up(&self, arm: usize) -> bool {
        matches!(self.arms[arm], Arm::Up(_))
    }

    /// Lifts an arm, unless it's already up or still resting.
    pub fn lift(&mut self, arm: usize) -> bool {
        let ready = !self.over() && matches!(self.arms.get(arm), Some(Arm::Ready));
        if ready {
            self.arms[arm] = Arm::Up(UP);
        }
        ready
    }

    pub fn tick(&mut self, ms: f32) -> Events {
        let mut events = Events::default();
        if self.over() {
            return events;
        }
        for slot in &mut self.things {
            let Some(thing) = slot else { continue };
            thing.left -= ms;
            let up = matches!(self.arms[thing.arm], Arm::Up(_));
            if up && thing.left <= EARLY && thing.left >= -LATE {
                events.caught |= 1 << thing.arm;
                self.score += 1;
                *slot = None;
            } else if thing.left < -LATE && self.drops < DROPS {
                events.dropped |= 1 << thing.arm;
                self.drops += 1;
                *slot = None;
            }
        }
        for arm in &mut self.arms {
            *arm = match *arm {
                Arm::Up(left) if left <= ms => Arm::Resting(REST + left - ms),
                Arm::Up(left) => Arm::Up(left - ms),
                Arm::Resting(left) if left <= ms => Arm::Ready,
                Arm::Resting(left) => Arm::Resting(left - ms),
                Arm::Ready => Arm::Ready,
            };
        }
        self.until_next -= ms;
        while self.until_next <= 0.0 {
            self.send_one();
        }
        events
    }

    /// Drops something new. Both the fall and the gap shorten as things are caught.
    fn send_one(&mut self) {
        let pace = self.score as f32;
        let trip = (2600.0 - 30.0 * pace).max(1000.0);
        let arm = loop {
            let arm = self.roll() as usize % ARMS;
            if !self.recent.contains(&arm) {
                break arm;
            }
        };
        self.fallen += 1;
        let thing = Thing { id: self.fallen, arm, left: trip + self.until_next, trip };
        if let Some(slot) = self.things.iter_mut().find(|slot| slot.is_none()) {
            *slot = Some(thing);
        }
        self.recent = [self.recent[1], arm];
        self.until_next += (1300.0 - 16.0 * pace).max(380.0);
    }

    /// The next number from a small random number generator (xorshift).
    fn roll(&mut self) -> u32 {
        self.dice ^= self.dice << 13;
        self.dice ^= self.dice >> 17;
        self.dice ^= self.dice << 5;
        self.dice >> 8
    }
}
