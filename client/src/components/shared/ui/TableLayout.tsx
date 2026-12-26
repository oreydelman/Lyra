import {
  Table,
  TableBody,
  TableCell,
  TableCellProps,
  TableHead,
  TableProps,
  TableRow,
  Typography,
  TypographyProps,
} from '@mui/material';
import { ReactNode } from 'react';

export interface TableColumn<TKey extends string> {
  key: TKey;
  label: ReactNode;
  align?: TableCellProps['align'];
  sortDirection?: TableCellProps['sortDirection'];
  // For a column of plain text. A column of fields or buttons leaves it out.
  textProps?: TypographyProps;
  minWidth?: number;
}

export interface TableLayoutRow<TKey extends string> {
  id: string;
  cells: Record<TKey, ReactNode>;
  onClick?: () => void;
}

interface TableLayoutProps<TKey extends string> extends TableProps {
  columns: TableColumn<TKey>[];
  rows: TableLayoutRow<TKey>[];
  hasHover?: boolean;
  // Shown under the header when there are no rows.
  emptyRow?: ReactNode;
}

// The columns hold the look, so the real rows and the loading ones only bring their cells.
const TableLayout = <TKey extends string>({
  columns,
  rows,
  hasHover = false,
  emptyRow,
  ...tableProps
}: TableLayoutProps<TKey>) => (
  <Table {...tableProps}>
    <TableHead>
      <TableRow>
        {columns.map(({ key, label, align, sortDirection }) => (
          <TableCell key={key} align={align} sortDirection={sortDirection}>
            {label}
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
    <TableBody>
      {rows.map(({ id, cells, onClick }) => (
        <TableRow
          key={id}
          hover={hasHover || !!onClick}
          onClick={onClick}
          sx={{ cursor: onClick ? 'pointer' : undefined }}
        >
          {columns.map(({ key, align, textProps, minWidth }) => (
            <TableCell key={key} align={align} sx={{ minWidth }}>
              {textProps ? (
                <Typography component="div" {...textProps}>
                  {cells[key]}
                </Typography>
              ) : (
                cells[key]
              )}
            </TableCell>
          ))}
        </TableRow>
      ))}
      {rows.length === 0 && emptyRow}
    </TableBody>
  </Table>
);

export default TableLayout;
