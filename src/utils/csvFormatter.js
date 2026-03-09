exports.formatHeader = (columns, delimiter = ",") => {
 return columns.join(delimiter)
}

exports.formatRow = (row, delimiter = ",", quoteChar = '"') => {

 return Object.values(row)
  .map(v => `${quoteChar}${v}${quoteChar}`)
  .join(delimiter)

}