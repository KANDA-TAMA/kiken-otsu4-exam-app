import { lawQuestions } from './lawQuestions'
import { scienceQuestions } from './scienceQuestions'

export const YEARS = {
  H30:{label:'平成30年度',order:1},
  R01:{label:'令和元年度',order:2},
  R02:{label:'令和2年度',order:3},
  R03:{label:'令和3年度',order:4},
  R04:{label:'令和4年度',order:5},
  R05:{label:'令和5年度',order:6},
  R06:{label:'令和6年度',order:7},
}

export const SUBJECTS = {
  law:'法令',
  science:'火薬学',
}

export const CATEGORIES = {
  definition:{label:'{火薬類|かやくるい}の定義・分類',subject:'law'},
  manufacturing:{label:'製造',subject:'law'},
  sales:{label:'販売',subject:'law'},
  transfer:{label:'{譲渡|じょうと}・{譲受|じょうじゅ}',subject:'law'},
  storage:{label:'{貯蔵|ちょぞう}',subject:'law'},
  consumption:{label:'消費',subject:'law'},
  transportation:{label:'運搬',subject:'law'},
  disposal:{label:'廃棄',subject:'law'},
  safetyManager:{label:'保安責任者',subject:'law'},
  prevention:{label:'{危害|きがい}予防規程・届出',subject:'law'},
  classification:{label:'火薬類の分類・性質',subject:'science'},
  explosionTheory:{label:'{爆発|ばくはつ}の理論',subject:'science'},
  initiation:{label:'{起爆|きばく}と{伝爆|でんばく}',subject:'science'},
  composition:{label:'火薬類の組成',subject:'science'},
  testing:{label:'性能試験',subject:'science'},
  blasting:{label:'{発破|はっぱ}',subject:'science'},
  pyrotechnics:{label:'{煙火|えんか}',subject:'science'},
  safety:{label:'安全取扱い',subject:'science'},
}

export const questions = [...lawQuestions, ...scienceQuestions]
