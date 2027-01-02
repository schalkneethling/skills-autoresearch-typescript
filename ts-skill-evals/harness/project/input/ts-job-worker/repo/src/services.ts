export interface Mailer {
  send(to: string, subject: string): Promise<void>;
}

export interface ImageStore {
  resize(imageId: string, width: number): Promise<void>;
}

export interface Cache {
  /** Removes every entry whose key starts with `prefix`, and returns how many it removed. */
  purge(prefix: string): number;
}

/** Everything a job may need to do its work. */
export interface Services {
  readonly mailer: Mailer;
  readonly images: ImageStore;
  readonly cache: Cache;
}

/** Services that do nothing but record each call, in order, as one line of text. For tests. */
export interface RecordingServices extends Services {
  readonly calls: readonly string[];
}

export function createRecordingServices(): RecordingServices {
  const calls: string[] = [];
  return {
    calls,
    mailer: {
      async send(to, subject) {
        calls.push(`mailer.send ${to} ${subject}`);
      },
    },
    images: {
      async resize(imageId, width) {
        calls.push(`images.resize ${imageId} ${width}`);
      },
    },
    cache: {
      purge(prefix) {
        calls.push(`cache.purge ${prefix}`);
        return 0;
      },
    },
  };
}
