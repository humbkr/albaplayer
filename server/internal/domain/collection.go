package domain

const (
	CollectionTypeTracks  = "tracks"
	CollectionTypeAlbums  = "albums"
	CollectionTypeArtists = "artists"
)

type Collection struct {
	Id           int    `db:"id"`      // Mandatory.
	UserId       int    `db:"user_id"` // Mandatory.
	Type         string `db:"type"`    // Mandatory, one of the CollectionType* constants.
	Title        string `db:"title"`
	Items        string `db:"items"` // Json array of items (track, album or artist) + position.
	Date         int64  `db:"created_at"`
	DateModified int64  `db:"updated_at"`
}

// IsValidCollectionType checks if a collection type is supported.
func IsValidCollectionType(collectionType string) bool {
	return collectionType == CollectionTypeTracks ||
		collectionType == CollectionTypeAlbums ||
		collectionType == CollectionTypeArtists
}
