// js/audio.js

const AudioSystem = {
  play: function(text, lang = "ar-SA") {
    if (!text) return;

    // Stop any currently playing audio
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;

    window.speechSynthesis.speak(utterance);
  }
};

window.AudioSystem = AudioSystem;
