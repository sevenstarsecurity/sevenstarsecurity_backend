export interface IRepository<T, CreateDTO, UpdateDTO> {
    findById(id: string): Promise<T | null>;
    findMany(params?: any): Promise<T[]>;
    create(data: CreateDTO): Promise<T>;
    update(id: string, data: UpdateDTO): Promise<T>;
    delete(id: string): Promise<boolean>;
}
//# sourceMappingURL=index.d.ts.map