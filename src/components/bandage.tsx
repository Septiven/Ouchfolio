/** The two parts of a bandage, centred on 0,0 and 96 wide. The caller sets the outline. */
export function Bandage() {
  return (
    <>
      <rect x={-48} y={-19} width={96} height={38} rx={19} fill="#ffd9b0" />
      <rect x={-17} y={-19} width={34} height={38} fill="#fffdf6" />
    </>
  );
}
