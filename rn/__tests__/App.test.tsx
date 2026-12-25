import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';

import { ServiceProvider } from '../src/app/ServiceContext';
import { MangaCard } from '../src/components/MangaCard';
import { createServiceContainer } from '../src/core/di';
import { ThemeProvider } from '../src/theme/ThemeContext';

test('renders MangaCard inside ServiceProvider and ThemeProvider', async () => {
  const container = createServiceContainer();
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(
      <ServiceProvider container={container}>
        <ThemeProvider initialMode="dark">
          <MangaCard title="Yotsuba&!" badge="NEW" onPress={() => {}} />
        </ThemeProvider>
      </ServiceProvider>,
    );
  });

  const texts = renderer?.root
    .findAllByType(Text)
    .map(node => node.props.children);
  expect(texts).toContain('Yotsuba&!');
  expect(texts).toContain('NEW');

  await ReactTestRenderer.act(async () => {
    renderer?.unmount();
  });
});
