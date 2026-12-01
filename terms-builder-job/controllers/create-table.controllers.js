
export const createTable = async (pgClient, tableName) => {
    try {
        await pgClient.query(`
            CREATE TABLE IF NOT EXISTS ${tableName} (
                term VARCHAR(50) PRIMARY KEY CHECK (term ~ '^[ -~]{1,50}$'),
                c   INT NOT NULL DEFAULT 0,
                c_s INT NOT NULL DEFAULT 0,
                n_s INT NOT NULL DEFAULT 0
            )
        `);
    }
    catch(error) {
        console.log("Error while creating the table : ", error);
        throw error;
    }
}