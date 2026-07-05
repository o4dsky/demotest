class DatabaseExecutor {

    constructor(db) {
        this.db = db;
    }

    async execute(node) {

        const {
            sql,
            params
        } = node.action;

        const result =
            await this.db.query(
                sql,
                params
            );

        return result.rows;
    }
}

module.exports =
    DatabaseExecutor;