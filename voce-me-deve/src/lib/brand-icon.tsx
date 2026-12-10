import { ImageResponse } from "next/og";

/** Ícone do app em PNG (coração com $), para a tela inicial do celular. */
export function brandIcon(size: number) {
  const heart = size * 0.7;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#f25c54",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        <svg width={heart} height={heart} viewBox="0 0 64 64">
          <path d="M32 56 C14 44 6 35 6 24 a13 13 0 0 1 26-4 a13 13 0 0 1 26 4 c0 11-8 20-26 32z" fill="#fff7ef" />
        </svg>
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#f25c54",
            fontSize: size * 0.3,
            fontWeight: 900,
            paddingBottom: size * 0.02,
          }}
        >
          $
        </div>
      </div>
    ),
    { width: size, height: size },
  );
}
