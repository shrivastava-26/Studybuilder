import { AsyncLocalStorage } from 'async_hooks';

export interface RequestContext {
  requestId:     string;
  correlationId: string;
  actorId?:      string;
  actorRole?:    string;
  actorEmail?:   string;
  ip?:           string;
  userAgent?:    string;
  route?:        string;
  method?:       string;
  startTime:     number;
}

export const requestContextStorage = new AsyncLocalStorage<RequestContext>();

export const getRequestContext = (): RequestContext | undefined =>
  requestContextStorage.getStore();
