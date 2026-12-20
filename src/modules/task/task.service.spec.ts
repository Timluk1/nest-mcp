import { TaskService } from './task.service';

describe('TaskService', () => {
  const repository = { insert: jest.fn(), findByUuid: jest.fn() };
  const service = new TaskService(repository);

  it('rejects blank titles before inserting', async () => {
    await expect(service.createTask({ title: '  ' })).rejects.toThrow(
      'Task title cannot be empty',
    );
    expect(repository.insert).not.toHaveBeenCalled();
  });

  it('keeps the description and propagates insert failures', async () => {
    repository.insert.mockRejectedValueOnce(new Error('Insert failed'));

    await expect(
      service.createTask({ title: 'Test', description: 'Details' }),
    ).rejects.toThrow('Insert failed');
    expect(repository.insert).toHaveBeenCalledWith(
      expect.objectContaining({ description: 'Details' }),
    );
  });
});
