let areas = {};

async function cargarCarrera(){

    const carreraId = document.querySelector(
        ".career-explorer"
    ).dataset.carreraId;

    const archivos = {
        "1": "sociologia.json",
        "2": "geologia.json",
        "3": "carrera3.json"
    };

    const archivo = archivos[carreraId];

    if (!archivo) return;

    try{
        const respuesta = await fetch(`./data/${archivo}`);

        if (!respuesta.ok) {
            throw new Error("No se pudo cargar la carrera");
        }

        const datos = await respuesta.json();

        areas = datos.ambitos;

        generarBotones();

        console.log("Carrera cargada:", datos.nombre);

    } catch (error) {
        console.error("Error al cargar la carrera:", error);
    }
}

let botones = [];

function generarBotones(){
    
    const contenedor = document.getElementById("map-nodes");

    contenedor.innerHTML = "";

    const nombres = Object.keys(areas);
    const total = nombres.length;

    nombres.forEach((nombre, index) => {

        const boton = document.createElement("button");

        boton.type = "button";
        boton.className = "map-node";
        boton.dataset.area = nombre;
        boton.textContent = nombre;

        const angulo = (index / total) * 2 * Math.PI - Math.PI /2;  // calcular posicion botón

        const radioX = 35;
        const radioY = 38;

        const coseno = Math.cos(angulo);
        const seno = Math.sin(angulo);

        const x = 50 + radioX * 
            Math.sign(coseno) * Math.pow(Math.abs(coseno), 0.5);

        const y = 50 + radioY *
            Math.sign(seno) * Math.pow(Math.abs(seno), 0.5);

        boton.style.left = `${x}%`;
        boton.style.top = `${y}%`;

        boton.addEventListener("click", () => {

            if (boton.classList.contains("active")){
                restablecerPanel();
            } else {
                seleccionarArea(nombre);
            }
        });

        contenedor.appendChild(boton);
    });

    botones = document.querySelectorAll(".map-node");
}

function seleccionarArea(nombre) {
    const area = areas[nombre];

    if (!area) return;

    const detalles = area.detalles || {};

    const secciones = {
        "area-funciones": detalles.funciones,
        "area-formacion": detalles.formacion,
        "area-herramientas": detalles.herramientas,
        "area-cursos": detalles.cursos,
        "area-relacionados": detalles.relacionados,
        "area-origen": detalles.origen
    };

    let hayContenido = false;

    Object.entries(secciones).forEach(([id, contenido]) => {
        
        const elemento = document.getElementById(id);

        if (elemento){
            const seccion = elemento.closest("details");

            const tieneContenido =
                typeof contenido === "string" &&
                contenido.trim() !== "";

            elemento.textContent = tieneContenido ? contenido : "";

            seccion.hidden = !tieneContenido;
            seccion.open = false;

            if (tieneContenido){
                hayContenido = true;
            }
        }
    });

    document.querySelector(".panel-sections").hidden = !hayContenido;
    document.querySelector(".compare-button").hidden = false;

    document.querySelector(".related-jobs").hidden =
        !area.cargos?.length;

    document.getElementById("area-title").textContent = nombre;
    document.getElementById("job-title").textContent = area.cargo;
    document.getElementById("job-description").textContent = area.descripcion;
    document.getElementById("selected-area").textContent = nombre;

    const habilidades = document.querySelector(".skill-tags");
    habilidades.innerHTML = "";

    area.habilidades.forEach(habilidad => {
        const etiqueta = document.createElement("span");
        etiqueta.textContent = habilidad;
        habilidades.appendChild(etiqueta);
    });

    const cargos = document.querySelector(".job-list");
    cargos.innerHTML = "";

    area.cargos.forEach(cargo => {
        const boton = document.createElement("button");

        boton.type = "button";
        boton.className = "job-card";
        boton.textContent = cargo;

        boton.addEventListener("click", () => {

            const estabaSeleccionado =
                boton.classList.contains("active");

            document.querySelectorAll(".job-card").forEach(item => {
                item.classList.remove("active");
            });

            if (estabaSeleccionado) {
                document.getElementById("job-title").textContent =
                    area.cargo;
            } else {
                boton.classList.add("active");

                document.getElementById("job-title").textContent =
                    cargo;
            }
        });

        cargos.appendChild(boton);
    });

    botones.forEach(boton => {
        boton.classList.toggle(
            "active",
            boton.dataset.area === nombre
        );
    });
}

function restablecerPanel(){

    document.querySelector(".compare-button").hidden = true;
    document.querySelector(".panel-sections").hidden = true;
    document.querySelector(".related-jobs").hidden = true;


    botones.forEach(boton => {
        boton.classList.remove("active");
    });

    document.getElementById("area-title").textContent =
        "Selecciona un ámbito";

    document.getElementById("job-title").textContent = "";

    document.getElementById("job-description").textContent =
        "Selecciona un ámbito para conocer sus oportunidades profesionales.";

    document.getElementById("selected-area").textContent =
        "Cargos relacionados";

    document.querySelector(".skill-tags").innerHTML = "";
    document.querySelector(".job-list").innerHTML = "";

    document.querySelectorAll(".panel-sections details").forEach(seccion => {
        seccion.open = false;

        const parrafo = seccion.querySelector("p");

        if (parrafo) {
            parrafo.textContent ="";
        }
    });
}

cargarCarrera();
