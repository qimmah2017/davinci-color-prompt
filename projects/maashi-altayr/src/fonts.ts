import {continueRender, delayRender, staticFile} from 'remotion';

export const RUQAA = 'StoryRuqaa';
export const ALMARAI = 'StoryAlmarai';

const faces: [string, string, string][] = [
  [RUQAA, 'aref-ruqaa-arabic-700-normal.woff2', '700'],
  [RUQAA, 'aref-ruqaa-latin-700-normal.woff2', '700'],
  [ALMARAI, 'almarai-arabic-700-normal.woff2', '700'],
  [ALMARAI, 'almarai-latin-700-normal.woff2', '700'],
  [ALMARAI, 'almarai-arabic-800-normal.woff2', '800'],
  [ALMARAI, 'almarai-latin-800-normal.woff2', '800'],
];

const handle = delayRender('fonts');
Promise.all(
  faces.map(([fam, file, w]) => {
    const ff = new FontFace(fam, `url(${staticFile('fonts/' + file)}) format('woff2')`, {weight: w});
    return ff.load().then((l) => document.fonts.add(l));
  }),
).then(() => continueRender(handle));
