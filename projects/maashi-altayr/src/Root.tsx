import React from 'react';
import {Composition} from 'remotion';
import {Story, TOTAL} from './Story';
export const Root: React.FC = () => (
  <Composition id="MaashiAltayr" component={Story} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
);
