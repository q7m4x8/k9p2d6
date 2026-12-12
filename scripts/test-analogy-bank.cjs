const assert = require('node:assert/strict')
const { createHash } = require('node:crypto')
const { readFileSync } = require('node:fs')
const path = require('node:path')

const bank = JSON.parse(readFileSync(path.join(__dirname, '../data/analogy-1000/questions.json'), 'utf8'))
const questions = bank.questions
assert.equal(questions.length, 1202)
assert.equal(new Set(questions.map(q => q.id)).size, 1202)
assert.equal(bank.albums[0].papers.length, 60)
assert.deepEqual(bank.albums[0].papers.map(p => p.count), [...Array(59).fill(20), 22])

// Content proofreading must preserve record lookup, grading, and source order.
const identity = questions.map(q => [q.id, q.paper, q.number, q.answer, q.answerLetter, q.sourceQuestion])
const identityHash = createHash('sha256').update(JSON.stringify(identity)).digest('hex')
assert.equal(identityHash, '7c307091a3560fffbf5d42009159fd2ea726964674bc0ade5e815c49bae309cc')

const q = number => questions[number - 1]
assert.match(q(262).stem, /佶屈聱牙/)
assert.match(q(1165).stem, /殚精竭虑：鞠躬尽瘁/)
assert.equal(q(33).options[1], '门框：门楣：门扇')
assert.equal(q(97).options[1], '寸积铢累　从谏如流')
assert.equal(q(806).options[1], '荷花：菡萏')
assert.match(q(707).stem, /酒驾　对于　（ ）　相当于　（ ）　对于　尊敬/)
assert.equal(q(654).options[2], '水　人')
// 吴蒙 is the deliberately incorrect name in this distractor, explained below it.
assert.equal(q(462).options[3], '手不释卷：吴蒙：孙权')
assert.match(q(462).explanationSections.find(s => s.label === 'D项').text, /而非“吴蒙”/)
assert.equal(q(462).answerLetter, 'B')

for (const question of questions) {
  assert.equal(question.referenceMode, 'analogy-structured')
  assert.equal(question.options.length, 4)
  assert.equal(new Set(question.options).size, 4, question.id)
  for (const option of question.options) {
    assert.match(option, /[:：;；，,、\s—-]/u, `${question.id}: missing term separator`)
  }
  if (question.stem.includes('相当于')) {
    assert.doesNotMatch(question.stem, /[^\s](?:对于|之于|相当于)|(?:对于|之于|相当于)[^\s]/u, question.id)
  }
  for (const section of question.explanationSections) {
    assert.ok(section.text.trim(), question.id)
    assert.ok(section.terms.every(term => section.text.includes(term)), question.id)
  }
}
console.log('Verified 1202 text questions, source distractors, term spacing, explanation highlights, and preserved record identities.')
