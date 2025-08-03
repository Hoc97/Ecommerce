import { FilterQuery, Model } from 'mongoose';
import { AbstractDocument } from './abstract.schema';

export abstract class AbstractRepository<TDocument extends AbstractDocument> {
  constructor(protected readonly model: Model<TDocument>) {}

  async find(filter: FilterQuery<TDocument>): Promise<TDocument[]> {
    return this.model.find({ ...filter, deletedAt: { $exists: false } }).exec();
  }

  async findOne(filter: FilterQuery<TDocument>): Promise<TDocument | null> {
    return this.model
      .findOne({ ...filter, deletedAt: { $exists: false } })
      .exec();
  }

  async findAndCount(
    filter: FilterQuery<TDocument>,
  ): Promise<{ results: TDocument[]; count: number }> {
    const results = await this.model
      .find({ ...filter, deletedAt: { $exists: false } })
      .exec();
    const count = await this.model.countDocuments({
      ...filter,
      deletedAt: { $exists: false },
    });
    return { results, count };
  }

  async softDelete(id: string): Promise<TDocument | null> {
    return this.model.findByIdAndUpdate(
      id,
      { deletedAt: new Date() },
      { new: true },
    );
  }

  async create(data: Partial<TDocument>): Promise<TDocument> {
    const doc = new this.model(data);
    return doc.save();
  }

  async update(
    id: string,
    data: Partial<TDocument>,
  ): Promise<TDocument | null> {
    return this.model.findByIdAndUpdate(id, data, { new: true }).exec();
  }
}
