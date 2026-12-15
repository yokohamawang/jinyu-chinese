# Grade 4 short scene lessons

Lessons 3 and 4 use the route data and renderer in `grade4-next-lessons.js` and `grade4.js`. They keep the existing course dialogue/lesson unlocks. Each lesson has three short scenes, 10 scored questions and an independent, optional game. All exact times are planning targets only; none are displayed.

- One scene should teach or test a recognizable goal. If an illustration gives away a listening or reading answer, use a neutral opening image, use the answer image only in feedback, or omit it.
- Author one fixed spoken clip per listening prompt and playable reading line. A passage spoken by one character should stay in one voice. Attach a complete, playable sentence after fill-in and ordering questions. Games play speech only on learner request.
- Reuse the shared pinyin switch, handwriting workshop, open-answer editor and shorter scene results. Keep different game mechanics on neighboring lessons. The game must not record an exam attempt or add a pass condition.
- Leave legacy keys intact for reviews and section challenges. Author fresh item IDs starting at 20 on each newly remodeled lesson; do not reuse an old ID for a new question. Same 8/10 pass threshold; retain the old completed records.

In 301.798 the four scene illustrations are original. Existing course narration is reused for each lesson dialogue, 上班, 认识, the bus listening item and the six-o'clock listening item. The other fixed practice/game clips are generated with the same zh-CN-XiaoxiaoNeural settings (-8% rate). The added writing data is from Hanzi Writer Data 2.0.1 under the Arphic Public License; paths retain the original coordinate system, and median Y coordinates convert to the shared workshop display space.

301.799 covers all story scenes, including the workplace reading. Context art is visible before answering; if a picture would disclose who works in a bank, who went to the bookstore, or where two people met, it appears only on the answer card. Mobile verification should check both states, not just the lesson menu.

Starting with 301.800, the Lesson 2 vocabulary section is the shared course-card template for subsequent lessons. Supply vocabulary content and its optional audio source via `lessonWords`, not a second renderer or style. The recorded practice glossary uses the Lesson 2 list renderer. Preserve the other course interactions, pinyin, story and progress. Vary the games and content, not the common controls.

## 301.801–301.802: one teaching view

Lesson 1 renders its existing five playable words inline below the dialogue, using the shared Lesson 2 template in `grade4-study-vocabulary.js` and its CSS. Keep the word popup available in recording/review, where the inline list is not present.

For lessons 3 onward, reuse `studyCard`, `photoLessonLine`, the shared inline vocabulary, the same audio player and recording entry. The Lesson 2 player appearance and assets are unchanged. A story supplies two dialogue-matched frames and a transition time; the transition follows playback time and never runs ahead while audio is loading. Only the scenario, vocabulary content and bonus games should vary by lesson.

Chapter 2 (lessons 5–8) keeps the original teaching sentences and audio and adds three short scenario exercises per lesson. Only public, already-published KoePanda audio is used for the new fixed clips. Each full conversation is a local assembly of its own two original lines, with one brief pause for the scene change; short listening and reading clips are exact existing sentences. Keep the optional games independent of the exam pass score.

QA: on both narrow and regular mobile widths, verify each lesson's spoken first/second sentence, two story states, visible vocabulary, pinyin on/off, recording reference, each workshop character, each practice scene, score and all levels of its bonus game. Review should preserve the same story context and not reveal the answer early. Do not mark the following chapter complete until those checks pass.
