export class INotificacionRepository {
  async getAll(_page, _size) {
    throw new Error('INotificacionRepository: getAll() not implemented')
  }

  async countUnread() {
    throw new Error('INotificacionRepository: countUnread() not implemented')
  }

  async markAsRead(_id) {
    throw new Error('INotificacionRepository: markAsRead() not implemented')
  }
}
