const { Model, DataTypes } = require('sequelize');
const sequelize = require('../config/connection');

class SavedPost extends Model {}

SavedPost.init(
  {
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
      references: {
        model: 'user',
        key: 'id'
      }
    },
    post_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
      references: {
        model: 'post',
        key: 'id'
      }
    }
  },
  {
    sequelize,
    freezeTableName: true,
    underscored: true,
    modelName: 'saved_post',
    indexes: [
      {
        fields: ['post_id']
      }
    ]
  }
);

module.exports = SavedPost;
