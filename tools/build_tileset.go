// build_tileset composes sprites/tileset.png from the individual tile PNGs
// under sprites/tiles/. Run once (or whenever the source tiles change):
//
//	go run tools/build_tileset.go
//
// Output: sprites/tileset.png — a 16x1 grid of 32x32 tiles (512x32 pixels).
// Tile IDs are 1-based and correspond to column index + 1 in the atlas.
// ID 0 is reserved for "empty" in the tile maps.
package main

import (
	"fmt"
	"image"
	"image/color"
	"image/png"
	"log"
	"os"
	"path/filepath"
)

const (
	tileSize   = 32
	atlasCols  = 16
	atlasRows  = 1
	spritesDir = "sprites"
	tilesDir   = "sprites/tiles"
	outputPath = "sprites/tileset.png"
)

// entry describes how one atlas column is filled from a source PNG.
// If srcW/srcH == tileSize and no scale is needed, the source is copied as-is.
// If scaleTo != 0, the source is first nearest-neighbor scaled to
// (scaleTo x scaleTo) or (scaleToW x scaleToH) and then the sub-rect
// (sx, sy, tileSize, tileSize) is extracted. This lets one 64x64-scaled
// pipe yield four tiles (TL, TR, BL, BR).
type entry struct {
	name      string
	col       int
	file      string
	scaleToW  int // 0 = no scale
	scaleToH  int // 0 = no scale
	sx, sy    int // sub-rect origin inside the (possibly scaled) source
}

func main() {
	entries := []entry{
		{"ground_o", 0, "overworld_ground.png", tileSize, tileSize, 0, 0},
		{"brick_o", 1, "overworld_brick_1.png", 0, 0, 0, 0},
		{"brick_o2", 2, "overworld_brick_2.png", 0, 0, 0, 0},
		{"ground_u", 3, "underworld_ground.png", tileSize, tileSize, 0, 0},
		{"brick_u", 4, "underworld_brick_1.png", 0, 0, 0, 0},
		{"brick_u2", 5, "underworld_brick_2.png", tileSize, tileSize, 0, 0},
		{"water_top", 6, "water_with_tides.png", tileSize, 2 * tileSize, 0, 0},
		{"water_body", 7, "water_block.png", 0, 0, 0, 0},
		{"pipe_o_tl", 8, "normal_pipe.png", 2 * tileSize, 2 * tileSize, 0, 0},
		{"pipe_o_tr", 9, "normal_pipe.png", 2 * tileSize, 2 * tileSize, tileSize, 0},
		{"pipe_o_bl", 10, "normal_pipe.png", 2 * tileSize, 2 * tileSize, 0, tileSize},
		{"pipe_o_br", 11, "normal_pipe.png", 2 * tileSize, 2 * tileSize, tileSize, tileSize},
		{"pipe_u_tl", 12, "underworld_normal_pipe.png", 2 * tileSize, 2 * tileSize, 0, 0},
		{"pipe_u_tr", 13, "underworld_normal_pipe.png", 2 * tileSize, 2 * tileSize, tileSize, 0},
		{"pipe_u_bl", 14, "underworld_normal_pipe.png", 2 * tileSize, 2 * tileSize, 0, tileSize},
		{"pipe_u_br", 15, "underworld_normal_pipe.png", 2 * tileSize, 2 * tileSize, tileSize, tileSize},
	}

	atlas := image.NewRGBA(image.Rect(0, 0, atlasCols*tileSize, atlasRows*tileSize))

	for _, e := range entries {
		src := loadPNG(filepath.Join(tilesDir, e.file))
		if e.scaleToW > 0 && e.scaleToH > 0 {
			src = nearestNeighborScale(src, e.scaleToW, e.scaleToH)
		}
		blit(atlas, src, e.col*tileSize, 0, e.sx, e.sy, tileSize, tileSize)
		fmt.Printf("  atlas col %2d ← %-30s  (%s)\n", e.col, e.file, e.name)
	}

	if err := os.MkdirAll(spritesDir, 0755); err != nil {
		log.Fatalf("mkdir %s: %v", spritesDir, err)
	}
	out, err := os.Create(outputPath)
	if err != nil {
		log.Fatalf("create %s: %v", outputPath, err)
	}
	defer out.Close()
	if err := png.Encode(out, atlas); err != nil {
		log.Fatalf("encode png: %v", err)
	}
	fmt.Printf("wrote %s (%dx%d)\n", outputPath, atlas.Bounds().Dx(), atlas.Bounds().Dy())
}

func loadPNG(path string) *image.RGBA {
	f, err := os.Open(path)
	if err != nil {
		log.Fatalf("open %s: %v", path, err)
	}
	defer f.Close()
	img, err := png.Decode(f)
	if err != nil {
		log.Fatalf("decode %s: %v", path, err)
	}
	b := img.Bounds()
	rgba := image.NewRGBA(image.Rect(0, 0, b.Dx(), b.Dy()))
	for y := 0; y < b.Dy(); y++ {
		for x := 0; x < b.Dx(); x++ {
			rgba.Set(x, y, img.At(b.Min.X+x, b.Min.Y+y))
		}
	}
	return rgba
}

func nearestNeighborScale(src *image.RGBA, dstW, dstH int) *image.RGBA {
	dst := image.NewRGBA(image.Rect(0, 0, dstW, dstH))
	sw, sh := src.Bounds().Dx(), src.Bounds().Dy()
	for y := 0; y < dstH; y++ {
		sy := y * sh / dstH
		for x := 0; x < dstW; x++ {
			sx := x * sw / dstW
			dst.Set(x, y, src.At(sx, sy))
		}
	}
	return dst
}

func blit(dst *image.RGBA, src *image.RGBA, dx, dy, sx, sy, w, h int) {
	for y := 0; y < h; y++ {
		for x := 0; x < w; x++ {
			c := src.RGBAAt(sx+x, sy+y)
			if c == (color.RGBA{}) {
				continue
			}
			dst.Set(dx+x, dy+y, c)
		}
	}
}
