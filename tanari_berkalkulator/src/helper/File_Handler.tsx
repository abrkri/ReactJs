import ExcelJS from "exceljs";

const File_Handler = async () => {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile("assets/Megtartott_órák_export_MINTA.xlsx");
  var sheeta = "";
  workbook.eachSheet((sheet) => {
    sheeta = sheet.name;
  });
  return (
    <>
      <div>{sheeta}</div>
    </>
  );
};

export default File_Handler;
