export type EmployeeRow = [string, string, string, string, string, string]

// [Name, Position, City, ID, StartDate, Salary]
export interface EmployeeParsed {
  name: string
  position: string
  city: string
  id: string
  startDate: string
  salary: string
}

export function parseEmployee(row: EmployeeRow): EmployeeParsed {
  return {
    name: row[0],
    position: row[1],
    city: row[2],
    id: row[3],
    startDate: row[4],
    salary: row[5],
  }
}
