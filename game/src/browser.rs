//! What the site can call. Only numbers cross between the two, so things in
//! the air are laid out as rows of four: id, arm, how far it has fallen
//! (1 is the arm), and whether lifting the arm now would catch it.

use crate::{ARMS, Game, MOST, UP};
use std::cell::RefCell;

struct Table {
    game: Game,
    rows: [[f32; 4]; MOST],
}

thread_local! {
    static TABLE: RefCell<Table> = const {
        RefCell::new(Table { game: Game::new(0), rows: [[0.0; 4]; MOST] })
    };
}

fn with<T>(act: impl FnOnce(&mut Table) -> T) -> T {
    TABLE.with_borrow_mut(act)
}

#[unsafe(no_mangle)]
pub extern "C" fn start(seed: u32) {
    with(|table| table.game = Game::new(seed));
}

/// Moves the game on. Bits 0 to 5 are arms that caught something, bits 8 to 13 arms that dropped it.
#[unsafe(no_mangle)]
pub extern "C" fn tick(ms: f32) -> u32 {
    with(|table| {
        let events = table.game.tick(ms);
        events.caught | events.dropped << 8
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn lift(arm: u32) -> bool {
    with(|table| table.game.lift(arm as usize))
}

/// Which arms are up, one bit each.
#[unsafe(no_mangle)]
pub extern "C" fn raised() -> u32 {
    with(|table| (0..ARMS).filter(|&arm| table.game.is_up(arm)).fold(0, |bits, arm| bits | 1 << arm))
}

#[unsafe(no_mangle)]
pub extern "C" fn score() -> u32 {
    with(|table| table.game.score())
}

#[unsafe(no_mangle)]
pub extern "C" fn drops() -> u32 {
    with(|table| table.game.drops())
}

#[unsafe(no_mangle)]
pub extern "C" fn over() -> bool {
    with(|table| table.game.over())
}

/// Lays out what's in the air and returns how many rows there are.
#[unsafe(no_mangle)]
pub extern "C" fn count() -> usize {
    with(|table| {
        let mut count = 0;
        for thing in table.game.things() {
            let ready = thing.left <= UP;
            table.rows[count] = [thing.id as f32, thing.arm as f32, 1.0 - thing.left / thing.trip, ready as u8 as f32];
            count += 1;
        }
        count
    })
}

/// Where the rows are in memory.
#[unsafe(no_mangle)]
pub extern "C" fn rows() -> *const f32 {
    with(|table| table.rows.as_ptr().cast())
}
