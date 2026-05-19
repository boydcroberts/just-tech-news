const up = async (sequelize, transaction) => {
  await sequelize.query(
    `
    CREATE TABLE IF NOT EXISTS saved_post (
      user_id INT NOT NULL,
      post_id INT NOT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (user_id, post_id),
      KEY idx_saved_post_post_id (post_id),
      CONSTRAINT fk_saved_post_user
        FOREIGN KEY (user_id) REFERENCES user (id)
        ON DELETE CASCADE ON UPDATE CASCADE,
      CONSTRAINT fk_saved_post_post
        FOREIGN KEY (post_id) REFERENCES post (id)
        ON DELETE CASCADE ON UPDATE CASCADE
    );
  `,
    { transaction }
  );
};

const down = async (sequelize, transaction) => {
  await sequelize.query('DROP TABLE IF EXISTS saved_post;', { transaction });
};

module.exports = { up, down };
