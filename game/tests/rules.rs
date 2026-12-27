use arms_full::{ARMS, DROPS, Game, REST, Thing, UP};

const FRAME: f32 = 16.0;

/// Runs the game with a player who lifts an arm once something is `early` ms away.
/// Stops when it's over or after `limit` ms.
fn play(game: &mut Game, early: f32, limit: f32) {
    let mut time = 0.0;
    while time < limit && !game.over() {
        let ready: Vec<usize> = game.things().filter(|t| t.left <= early).map(|t| t.arm).collect();
        for arm in ready {
            game.lift(arm);
        }
        game.tick(FRAME);
        time += FRAME;
    }
}

/// Waits until something is on its way, and says what.
fn first_thing(game: &mut Game) -> Thing {
    for _ in 0..1000 {
        if let Some(thing) = game.things().next() {
            return *thing;
        }
        game.tick(FRAME);
    }
    panic!("nothing ever fell");
}

#[test]
fn a_well_timed_arm_catches() {
    let mut game = Game::new(1);
    let thing = first_thing(&mut game);
    game.tick(thing.left - 50.0);
    assert!(game.lift(thing.arm));
    let events = game.tick(FRAME);
    assert_eq!(events.caught, 1 << thing.arm);
    assert_eq!((game.score(), game.drops()), (1, 0));
    assert!(game.things().all(|t| t.id != thing.id));
}

#[test]
fn an_arm_lifted_too_early_is_down_again_when_it_matters() {
    let mut game = Game::new(1);
    let thing = first_thing(&mut game);
    game.lift(thing.arm);
    for _ in 0..(thing.left / FRAME) as usize + 30 {
        game.tick(FRAME);
    }
    assert_eq!(game.score(), 0);
    assert_eq!(game.drops(), 1);
}

#[test]
fn the_wrong_arm_catches_nothing() {
    let mut game = Game::new(1);
    let thing = first_thing(&mut game);
    game.tick(thing.left - 50.0);
    game.lift((thing.arm + 1) % ARMS);
    assert_eq!(game.tick(FRAME).caught, 0);
}

#[test]
fn an_arm_must_rest_before_lifting_again() {
    let mut game = Game::new(1);
    assert!(game.lift(2));
    assert!(!game.lift(2), "already up");
    game.tick(UP + 1.0);
    assert!(!game.lift(2), "resting");
    assert!(game.lift(3), "other arms are free");
    game.tick(REST + 1.0);
    assert!(game.lift(2));
}

#[test]
fn hammering_every_arm_does_not_win() {
    let mut game = Game::new(5);
    let mut time = 0.0;
    while !game.over() && time < 120_000.0 {
        for arm in 0..ARMS {
            game.lift(arm);
        }
        game.tick(FRAME);
        time += FRAME;
    }
    assert!(game.over());
}

#[test]
fn three_drops_end_the_game_and_nothing_moves_after_that() {
    let mut game = Game::new(9);
    let mut dropped = 0;
    for _ in 0..10_000 {
        dropped += game.tick(FRAME).dropped.count_ones();
    }
    assert_eq!(dropped, DROPS);
    assert!(game.over());
    let before: Vec<f32> = game.things().map(|t| t.left).collect();
    game.tick(FRAME);
    assert_eq!(before, game.things().map(|t| t.left).collect::<Vec<_>>());
    assert!(!game.lift(0));
}

#[test]
fn a_good_player_can_keep_going() {
    for seed in 0..50 {
        let mut game = Game::new(seed);
        play(&mut game, 60.0, 90_000.0);
        assert!(!game.over(), "seed {seed} was impossible, at {}", game.score());
        assert!(game.score() > 100);
    }
}

#[test]
fn it_speeds_up() {
    let mut game = Game::new(3);
    let slow = first_thing(&mut game).trip;
    play(&mut game, 60.0, 60_000.0);
    let fast = game.things().map(|t| t.trip).fold(f32::MAX, f32::min);
    assert!(fast < slow * 0.6, "{fast} is not much quicker than {slow}");
}

#[test]
fn every_arm_gets_its_turn_and_never_twice_running() {
    let mut game = Game::new(4);
    let (mut order, mut last) = (vec![], 0);
    while order.len() < 60 {
        play(&mut game, 60.0, FRAME);
        for thing in game.things().filter(|t| t.id > last) {
            order.push(thing.arm);
        }
        last = game.things().map(|t| t.id).max().unwrap_or(last).max(last);
    }
    for arm in 0..ARMS {
        assert!(order.contains(&arm), "arm {arm} never used");
    }
    assert!(order.windows(2).all(|pair| pair[0] != pair[1]));
}

#[test]
fn games_differ_by_seed_but_repeat_for_the_same_one() {
    let arms = |seed| {
        let mut game = Game::new(seed);
        play(&mut game, 60.0, 20_000.0);
        game.things().map(|t| (t.arm, t.left.to_bits())).collect::<Vec<_>>()
    };
    assert_eq!(arms(7), arms(7));
    assert_ne!(arms(7), arms(8));
}
