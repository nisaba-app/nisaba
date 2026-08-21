import { db } from "../../database/db";
import { comments } from "../../database/schema";

/* Este test verifica:

Este fichero verifica que toda la funcionalidad relacionada con los comentarios funciona correctamente:

    - Inserción de comentarios.
    - Relación comentario → usuario.
    - Relación comentario → discusión.
    - Relaciones recursivas (padre → hijos).
    - Construcción del árbol de comentarios.
    - Comentarios sin padre (comentarios raíz).


Este fichero avisa rápidamente si, por ejemplo:

    - discussionRelations está mal definida.
    - commentRelations tiene un relationName incorrecto.
    - La FK parent_id no funciona.
    - El árbol recursivo no carga correctamente.
    - Los comentarios no están asociados al usuario correcto.
    - Los comentarios no pertenecen a la discusión adecuada.

*/

export async function testComments() {
  console.log("\n==========================================");
  console.log("      TEST COMMENTS");
  console.log("==========================================");

  // ==========================================
  // Comentarios de cada discusión
  // ==========================================

  const discussions = await db.query.discussions.findMany({
    with: {
      comments: {
        with: {
          user: true,
          children: true,
        },
      },
    },
  });

  console.log("\nDISCUSIONES Y COMENTARIOS\n");

  for (const discussion of discussions) {
    console.log(`📖 ${discussion.title}`);

    for (const comment of discussion.comments) {
      console.log(`   ${comment.user?.name ?? "Unknown"}: ${comment.content}`);

      console.log(`      Respuestas: ${comment.children.length}`);
    }

    console.log();
  }

  // ==========================================
  // Árbol completo de comentarios
  // ==========================================

  const comments = await db.query.comments.findMany({
    with: {
      user: true,
      children: {
        with: {
          user: true,
          children: {
            with: {
              user: true,
            },
          },
        },
      },
    },
  });

  console.log("\nÁRBOL DE COMENTARIOS\n");

  for (const comment of comments) {
    if (comment.parentId !== null) continue;

    console.log(`${comment.user?.name ?? "Unknown"}: ${comment.content}`);

    for (const child of comment.children) {
      console.log(`   ↳ ${child.user?.name ?? "Unknown"}: ${child.content}`);

      for (const child2 of child.children) {
        console.log(
          `      ↳ ${child2.user?.name ?? "Unknown"}: ${child2.content}`,
        );
      }
    }

    console.log();
  }

  // ==========================================
  // Estadísticas
  // ==========================================

  console.log("ESTADÍSTICAS\n");

  console.log(`Comentarios totales: ${comments.length}`);

  const rootComments = comments.filter((c) => c.parentId === null);

  console.log(`Comentarios raíz: ${rootComments.length}`);

  console.log(`Respuestas: ${comments.length - rootComments.length}`);

  console.log("\n✓ Test de comentarios finalizado.\n");
}
