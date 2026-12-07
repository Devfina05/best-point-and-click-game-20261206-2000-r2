// The Lantern of Pulau Kabut — dialogue.
// A single line box at the foot of the scene, typed out letter by letter,
// with a speaker name. The box always shows the last thing said, so every
// screenshot carries a dialogue line. Nothing here knows the story; the
// story hands it lines.

export function createDialogue() {
  return {
    speaker: 'Lana',
    text: '',
    shown: 0, // characters revealed by the typewriter
    typing: false,
    queue: [],
  };
}

export function say(dialogue, speaker, text) {
  dialogue.speaker = speaker;
  dialogue.text = text;
  dialogue.shown = 0;
  dialogue.typing = true;
  dialogue.queue = [];
}

export function sayLater(dialogue, speaker, text) {
  dialogue.queue.push({ speaker, text });
}

export function stepDialogue(dialogue, dt) {
  if (!dialogue.typing) return;
  dialogue.shown += dt * 90;
  if (dialogue.shown >= dialogue.text.length) {
    dialogue.shown = dialogue.text.length;
    dialogue.typing = false;
  }
}

// A click while typing finishes the line; a click after it moves to the
// queued line, if any. Returns true when the click was spent on dialogue.
export function clickDialogue(dialogue) {
  if (dialogue.typing) {
    dialogue.shown = dialogue.text.length;
    dialogue.typing = false;
    return true;
  }
  if (dialogue.queue.length > 0) {
    const next = dialogue.queue.shift();
    say(dialogue, next.speaker, next.text);
    return true;
  }
  return false;
}

export function dialogueDone(dialogue) {
  return !dialogue.typing && dialogue.queue.length === 0;
}

export function visibleText(dialogue) {
  return dialogue.text.slice(0, Math.floor(dialogue.shown));
}
