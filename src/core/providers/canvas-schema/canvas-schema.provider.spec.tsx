import { act, renderHook } from '@testing-library/react';
import {
  CanvasSchemaProvider,
  useCanvasSchemaContext,
} from './canvas-schema.provider';
import {
  createDefaultDatabaseSchemaVm,
  TableVm,
} from './canvas-schema-vlatest.model';

const table: TableVm = {
  id: 'table-1',
  tableName: 'Users',
  x: 100,
  y: 200,
  fields: [{ id: 'field-1', name: '_id', type: 'objectId', PK: true }],
};

const renderWithCopiedTable = () => {
  const hook = renderHook(() => useCanvasSchemaContext(), {
    wrapper: CanvasSchemaProvider,
  });

  act(() => {
    hook.result.current.addTable(table);
    hook.result.current.doSelectElement(table.id);
  });
  act(() => hook.result.current.copySelectedTable());

  return hook;
};

describe('CanvasSchemaProvider New Page clipboard', () => {
  it('clears the copied table and prevents pasting into a new page', () => {
    const { result } = renderWithCopiedTable();
    expect(result.current.hasClipboardContent).toBe(true);

    act(() => result.current.createEmptySchema());

    expect(result.current.hasClipboardContent).toBe(false);
    expect(result.current.canvasSchema).toEqual(
      createDefaultDatabaseSchemaVm()
    );

    act(() => result.current.pasteTable());

    expect(result.current.canvasSchema).toEqual(
      createDefaultDatabaseSchemaVm()
    );
  });

  it('allows copying on the new page with the initial paste offset', () => {
    const { result } = renderWithCopiedTable();
    act(() => result.current.pasteTable());
    act(() => result.current.pasteTable());
    act(() => result.current.createEmptySchema());

    const newTable = { ...table, id: 'table-2', tableName: 'Orders' };
    act(() => {
      result.current.addTable(newTable);
      result.current.doSelectElement(newTable.id);
    });
    act(() => result.current.copySelectedTable());
    act(() => result.current.pasteTable());

    expect(result.current.hasClipboardContent).toBe(true);
    expect(result.current.canvasSchema.tables).toHaveLength(2);
    const pastedTable = result.current.canvasSchema.tables[1];
    expect(pastedTable).toMatchObject({
      tableName: 'Orders',
      x: newTable.x + 50,
      y: newTable.y + 50,
    });
    expect(pastedTable.id).not.toBe(newTable.id);
    expect(pastedTable.fields[0].id).not.toBe(newTable.fields[0].id);
  });
});
