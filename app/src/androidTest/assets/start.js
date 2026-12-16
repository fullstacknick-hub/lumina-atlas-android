// the sample journal, no movement, so a test sees the finished page
LAB.resetAll();
document.documentElement.dataset.motion='reduced';
LAB.save();LAB.render(true);
