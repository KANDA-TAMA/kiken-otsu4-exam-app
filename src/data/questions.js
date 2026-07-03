import { lawQuestions } from './lawQuestions'
import { physchemQuestions } from './physchemQuestions'
import { propertiesQuestions } from './propertiesQuestions'

// 乙4は過去問が非公開のため、本試験形式（35問）の模擬試験セットとして構成
export const YEARS = {
  set1:{label:'模擬試験 第1回',order:1},
  set2:{label:'模擬試験 第2回',order:2},
  set3:{label:'模擬試験 第3回',order:3},
  set4:{label:'模擬試験 第4回',order:4},
  set5:{label:'模擬試験 第5回',order:5},
  set6:{label:'模擬試験 第6回',order:6},
}

// 乙4の3科目（科目ごとに60%以上で合格）
export const SUBJECTS = {
  law:{label:'法令', short:'法令', total:15, icon:'📜'},
  physchem:{label:'物理・化学', short:'物化', total:10, icon:'⚗️'},
  properties:{label:'性質・消火', short:'性消', total:10, icon:'🔥'},
}

export const SUBJECT_KEYS = Object.keys(SUBJECTS)

export const CATEGORIES = {
  // 法令
  teigi:{label:'危険物の定義・類別',subject:'law'},
  shitei:{label:'指定数量・倍数計算',subject:'law'},
  tetsuzuki:{label:'許可・届出・{仮貯蔵|かりちょぞう}',subject:'law'},
  menjo:{label:'{免状|めんじょう}・保安講習',subject:'law'},
  hoan:{label:'保安体制・予防規程・定期点検',subject:'law'},
  kijun:{label:'位置・構造・設備の基準',subject:'law'},
  hyoji:{label:'標識・{掲示板|けいじばん}',subject:'law'},
  shokaSetsubi:{label:'消火設備・警報設備',subject:'law'},
  chozo:{label:'{貯蔵|ちょぞう}・取扱いの基準',subject:'law'},
  unpan:{label:'運搬・移送の基準',subject:'law'},
  meirei:{label:'行政命令・措置命令',subject:'law'},
  // 物理・化学
  butsuri:{label:'物理の基礎',subject:'physchem'},
  kagaku:{label:'化学の基礎',subject:'physchem'},
  nensho:{label:'燃焼理論',subject:'physchem'},
  shoka:{label:'消火理論',subject:'physchem'},
  seidenki:{label:'静電気',subject:'physchem'},
  // 性質・消火
  ruibetsu:{label:'各類の危険物の概要',subject:'properties'},
  kyotsu:{label:'第4類に共通する性状',subject:'properties'},
  tokushu:{label:'特殊{引火物|いんかぶつ}',subject:'properties'},
  dai1:{label:'第1石油類・アルコール類',subject:'properties'},
  dai2:{label:'第2石油類',subject:'properties'},
  dai34:{label:'第3・第4石油類・動植物油類',subject:'properties'},
  yobo:{label:'火災予防・消火方法',subject:'properties'},
}

export const questions = [...lawQuestions, ...physchemQuestions, ...propertiesQuestions]
