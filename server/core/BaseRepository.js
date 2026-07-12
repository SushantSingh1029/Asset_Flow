class BaseRepository {
  constructor(model) {
    this.model = model;
  }

  async create(data, session = null) {
    const doc = new this.model(data);
    return await doc.save({ session });
  }

  async findById(id, populate = [], session = null) {
    let query = this.model.findById(id);
    if (session) query = query.session(session);
    populate.forEach(p => { query = query.populate(p); });
    return await query.exec();
  }

  async findOne(filter, populate = [], session = null) {
    let query = this.model.findOne(filter);
    if (session) query = query.session(session);
    populate.forEach(p => { query = query.populate(p); });
    return await query.exec();
  }

  async update(id, updateData, session = null, populate = []) {
    let query = this.model.findByIdAndUpdate(id, updateData, { new: true, session });
    populate.forEach(p => { query = query.populate(p); });
    return await query.exec();
  }

  async updateOne(filter, updateData, session = null) {
    return await this.model.findOneAndUpdate(filter, updateData, { new: true, session }).exec();
  }

  async delete(id, session = null) {
    return await this.model.findByIdAndDelete(id, { session }).exec();
  }

  async findAndPaginate(filters = {}, sort = { createdAt: -1 }, page = 1, limit = 10, populate = []) {
    const skip = (page - 1) * limit;
    
    let query = this.model.find(filters).sort(sort).skip(skip).limit(limit).lean();
    populate.forEach(p => { query = query.populate(p); });
    
    const [data, total] = await Promise.all([
      query.exec(),
      this.model.countDocuments(filters)
    ]);
    
    return { 
      data, 
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) } 
    };
  }
}

module.exports = BaseRepository;
