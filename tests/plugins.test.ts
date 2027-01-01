/**
 * @jest-environment jsdom
 * @jest-environment-options {"customExportConditions": ["node"]}
 */
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';
import * as React from 'react';
import ReactDOM from 'react-dom';
import ReactTestUtils from 'react-dom/test-utils';
import * as Preact from 'preact';
import { act as preactAct } from 'preact/test-utils';

import { createStore } from '../src';
import * as reactPlugin from '../src/plugins/react';
import * as preactPlugin from '../src/plugins/preact';

const plugins: [string, any][] = [
  [
    'react',
    {
      plugin: reactPlugin,
      h: React.createElement,
      render: (ReactDOM as any).render,
      act: ReactTestUtils.act,
    },
  ],
  [
    'preact',
    {
      plugin: preactPlugin,
      h: Preact.h,
      render: Preact.render,
      act: preactAct,
    },
  ],
];

// Store updates are delivered in the next tick
const nextTick = () => new Promise(resolve => setTimeout(resolve, 0));

describe.each(plugins)('%s plugin', (name, { plugin, h, render, act }) => {
  let root: HTMLElement;

  beforeEach(() => {
    // Every change lands in the same millisecond
    jest.spyOn(Date, 'now').mockReturnValue(1700000000000);
    root = document.createElement('div');
  });

  afterEach(() => {
    act(() => {
      render(null as any, root);
    });
    jest.restoreAllMocks();
  });

  it('useStore shows every change made in the same millisecond', async () => {
    const storeName = `${name}-hook`;
    const store: any = createStore(storeName, { count: 0 });
    const Counter = () =>
      h(
        'i',
        null,
        plugin.useStore({ [storeName]: ['count'] })[storeName].count
      );

    act(() => {
      render(h(Counter), root);
    });
    expect(root.textContent).toBe('0');

    for (const count of [1, 2, 3]) {
      await act(async () => {
        store.count = count;
        await nextTick();
      });
      expect(root.textContent).toBe(String(count));
    }
  });
});
