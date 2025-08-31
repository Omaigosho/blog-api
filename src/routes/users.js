import { Router } from "express";
import pool from "../db";


const router = Router();


// GET /api/users
router.get( "/", async ( _req, res ) => {
    const [rows] = await pool.query( "SELECT id, name, email FROM users" );
    res.json( rows );
} );

// GET /api/users/:id
router.get( "/:id", async ( req, res ) => {
    const [rows] = await pool.execute(
        "SELECT id, name, email FROM users WHERE id = ?",
        [req.params.id]
    );
    if ( rows.length === 0 ) return res.status( 404 ).json( { error: "Usuario no encontrado" } );
    res.json( rows[0] );
} );

// POST /api/users
router.post( "/", async ( req, res ) => {
    const { name, email } = req.body;
    if ( !name?.trim() || !email?.trim() ) {
        return res.status( 400 ).json( { error: "name and email are required" } );
    }

    try {
        const [result] = await pool.execute(
            "INSERT INTO users (name, email) VALUES (?, ?)",
            [name.trim(), email.trim()]
        );
        const [rows] = await pool.execute(
            "SELECT id, name, email FROM users WHERE id = ?",
            [result.insertId]
        );
        res.status( 201 ).json( rows[0] );
    } catch ( err ) {
        if ( err.code === "ER_DUP_ENTRY" ) {
            return res.status( 409 ).json( { error: "email already exists" } );
        }
        console.error( err );
        res.status( 500 ).json( { error: "server error" } );
    }
} );

// PUT /api/users/:id
router.put( "/:id", async ( req, res ) => {
    const { name, email } = req.body;
    const [result] = await pool.execute(
        "UPDATE users SET name = ?, email = ? WHERE id = ?",
        [name, email, req.params.id]
    );
    if ( result.affectedRows === 0 ) return res.status( 404 ).json( { error: "User not found" } );
    res.json( { ok: true } );
} );

// DELETE /api/users/:id
router.delete( "/:id", async ( req, res ) => {
    const [result] = await pool.execute( "DELETE FROM users WHERE id = ?", [req.params.id] );
    if ( result.affectedRows === 0 ) return res.status( 404 ).json( { error: "User not found" } );
    res.status( 204 ).end();
} );

export default router;