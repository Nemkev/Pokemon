import { BadRequestException } from '@nestjs/common';
import { MongoIdPipe } from './mongo-id.pipe';

describe('MongoIdPipe', () => {
  const pipe = new MongoIdPipe();

  it('returns valid Mongo object ids', () => {
    const id = '665f53102267d336959056aa';

    expect(pipe.transform(id)).toBe(id);
  });

  it('rejects invalid ids before they reach services', () => {
    expect(() => pipe.transform('not-a-mongo-id')).toThrow(BadRequestException);
  });
});
