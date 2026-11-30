<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;use App\Models\Tarif;use Illuminate\Http\Request;
class TarifController extends Controller {public function index(){return Tarif::where('active',true)->orderBy('min_weight')->get();}public function store(Request $r){$d=$r->validate(['label'=>'required|string','min_weight'=>'required|numeric|min:0','max_weight'=>'required|numeric|gt:min_weight','price'=>'required|numeric|min:0','active'=>'boolean']);return Tarif::create($d);}public function update(Request $r,Tarif $tarif){$d=$r->validate(['label'=>'sometimes|string','min_weight'=>'sometimes|numeric|min:0','max_weight'=>'sometimes|numeric','price'=>'sometimes|numeric|min:0','active'=>'sometimes|boolean']);$tarif->update($d);return $tarif;}}
