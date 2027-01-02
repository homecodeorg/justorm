import * as React from 'react';
const { useState, useEffect, useMemo } = React;

import connector, { Config, InferStoreFromConfig } from '../connector';
import { createConnectedStore } from '../create';
import { createStore as _createStore } from '../';
import { nextUpdateId } from '../id';
import type { ProxyStore } from '../proxy';

function createUpdater(instance: React.Component<any, any>) {
  return () => instance.setState({ _justorm: nextUpdateId() });
}

export function createStore<T extends Record<string, any>>(
  instance: React.Component<any, any> | string,
  obj: T & ThisType<T>
): ProxyStore<T> {
  if (typeof instance === 'string')
    return _createStore(instance, obj) as ProxyStore<T>;
  return createConnectedStore(
    obj,
    createUpdater(instance as React.Component<any, any>)
  ) as ProxyStore<T>;
}

/**
 * Subscribes to a store or a set of stores and returns the store object.
 * For better typing, use the overload with explicit type parameter:
 * useStore<{user: UserStoreType}>({user: ['a']})
 */
export function useStore<
  T extends Record<string, any> = InferStoreFromConfig<Config>
>(config: Config): T {
  const [_, setUpdated] = useState(0);
  const api = useMemo(
    () => connector(config, () => setUpdated(nextUpdateId())),
    []
  );

  useEffect(() => {
    api.connect();
    return () => api.disconnect();
  }, []);

  return api.store as T;
}
